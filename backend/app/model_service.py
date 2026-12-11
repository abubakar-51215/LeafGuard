"""Loads one plant model, preprocesses images, predicts, and applies the decision logic.

Everything plant-specific (classes, threshold, size, mean/std, sigmoid or softmax) is read
from models/<plant>/model_config.json, so the same code serves apple, mango and lemon.

Two kinds of model:
  * multi-label (apple):   sigmoid -> each class is an independent probability,
                           a leaf can have several diseases at once.
  * single-label (mango, lemon): softmax -> probabilities add up to 100 %,
                           the model names exactly one class.
"""
import io
import json
import re
import threading
import time
from pathlib import Path
from typing import Dict, List

import numpy as np
import onnxruntime as ort
from PIL import Image, ImageOps

from .advice import ADVICE, PLANT_NAMES
from .config import MIN_PLANT_RATIO, MODELS_DIR


def _aa_weights(n_in: int, n_out: int) -> np.ndarray:
    """(n_out, n_in) matrix for antialiased bilinear resizing.

    Same algorithm as torch.nn.functional.interpolate(mode="bilinear", antialias=True,
    align_corners=False), which the training notebooks used (and which itself copies PIL).
    """
    scale = n_in / n_out
    support = scale if scale >= 1 else 1.0
    inv = 1 / scale if scale >= 1 else 1.0
    w = np.zeros((n_out, n_in), dtype=np.float64)
    for i in range(n_out):
        center = scale * (i + 0.5)
        lo = max(int(center - support + 0.5), 0)
        hi = min(int(center + support + 0.5), n_in)
        j = np.arange(lo, hi)
        k = np.clip(1 - np.abs((j - center + 0.5) * inv), 0, None)
        w[i, lo:hi] = k / k.sum()
    return w


def _softmax(x: np.ndarray) -> np.ndarray:
    e = np.exp(x - x.max(axis=1, keepdims=True))
    return e / e.sum(axis=1, keepdims=True)


def _sigmoid(x: np.ndarray) -> np.ndarray:
    return 1 / (1 + np.exp(-x))


class ModelService:
    def __init__(self, plant: str) -> None:
        self.plant = plant
        self.name = PLANT_NAMES.get(plant, plant.title())
        self.advice = ADVICE.get(plant, {})
        folder: Path = MODELS_DIR / plant
        cfg = json.loads((folder / "model_config.json").read_text())

        self.classes: List[str] = cfg["classes"]
        # apple config uses "threshold", mango/lemon use "confidence_threshold"
        self.threshold = float(cfg.get("threshold", cfg.get("confidence_threshold", 0.5)))
        self.size = int(cfg.get("input_size", 320))
        self.mean = np.array(cfg.get("mean", [0.485, 0.456, 0.406]), dtype=np.float32)
        self.std = np.array(cfg.get("std", [0.229, 0.224, 0.225]), dtype=np.float32)
        self.architecture = cfg.get("architecture", "")
        self.test_metrics = cfg.get("test_metrics", {})

        # sigmoid (multi-label) or softmax (single-label)
        activation = cfg.get("activation")
        if activation is None:
            activation = "sigmoid" if "multi-label" in cfg.get("task", "multi-label") else "softmax"
        self.activation = activation
        self.multi_label = activation == "sigmoid"

        # Training cached every image as a square (e.g. 352x352) and then resized it to the
        # model size (320x320). The size of that cache step is written in preprocessing_steps.
        self.cache_size = None
        for step in cfg.get("preprocessing_steps", []):
            m = re.search(r"(\d+)x\1 square", step)
            if m:
                self.cache_size = int(m.group(1))

        # Weights for the "cache size -> model size" resize, computed once.
        self._resize_w = (_aa_weights(self.cache_size, self.size)
                          if self.cache_size and self.cache_size != self.size else None)

        # Load once. model.onnx is made from model_scripted.pt by tools/export_onnx.py;
        # ONNX Runtime is ~50 MB instead of ~500 MB for PyTorch, so it fits on Vercel.
        opts = ort.SessionOptions()
        opts.log_severity_level = 3  # errors only
        self.session = ort.InferenceSession(str(folder / "model.onnx"), opts,
                                            providers=["CPUExecutionProvider"])
        self.input_name = self.session.get_inputs()[0].name
        self._lock = threading.Lock()  # one prediction at a time (thread-safe)
        # warm-up, so the first real photo is not slow
        self.session.run(None, {self.input_name: np.zeros((1, 3, self.size, self.size), np.float32)})

    # ---- preprocessing (same steps as the training notebooks) ----
    @staticmethod
    def open_image(data: bytes) -> Image.Image:
        img = Image.open(io.BytesIO(data))
        return ImageOps.exif_transpose(img).convert("RGB")

    def to_tensor(self, img: Image.Image) -> np.ndarray:
        """Photo -> float32 array of shape 1x3xHxW, normalised like in training."""
        img = img.copy()  # thumbnail() changes the image in place
        img.thumbnail((512, 512))
        if self._resize_w is not None:
            # 1) square cache size with PIL bilinear, exactly like the training cache
            img = img.resize((self.cache_size, self.cache_size), Image.BILINEAR)
            # 2) down to the model size with antialiased bilinear, like torchvision Resize
            x = np.asarray(img, dtype=np.float64)  # H x W x 3
            w = self._resize_w
            x = np.einsum("ih,hwc->iwc", w, x)       # resize height
            x = np.einsum("jw,iwc->ijc", w, x)       # resize width
            x = np.clip(np.round(x), 0, 255)         # back to uint8 values
        else:
            x = np.asarray(img.resize((self.size, self.size), Image.BILINEAR), dtype=np.float32)
        x = x.astype(np.float32) / 255.0
        x = (x - self.mean) / self.std
        return np.ascontiguousarray(x.transpose(2, 0, 1)[None], dtype=np.float32)

    def preprocess(self, data: bytes) -> np.ndarray:
        return self.to_tensor(self.open_image(data))

    # ---- "is this a leaf?" check ----
    @staticmethod
    def plant_ratio(img: Image.Image) -> float:
        """Share of the photo's subject that has a plant colour (green to yellow-green).

        Skin, walls, furniture and most other things have almost none, a leaf photo has a lot.
        Many mango/lemon photos show one small leaf on a plain black or white background, so
        we divide by the non-background pixels instead of all pixels.
        PIL HSV values are 0..255, so hue 40..170 degrees = 28..120.
        """
        small = img.copy()
        small.thumbnail((160, 160))
        h, s, v = (np.asarray(c, dtype=np.int16) for c in small.convert("HSV").split())
        plant = (h >= 28) & (h <= 120) & (s >= 51) & (v >= 31)
        background = (v < 40) | ((s < 30) & (v > 200))  # plain black or plain white
        if plant.mean() < 0.02:  # almost no green at all
            return float(plant.mean())
        return float(plant.mean() / max((~background).mean(), plant.mean()))

    # ---- inference ----
    def predict(self, data: bytes) -> dict:
        img = self.open_image(data)
        ratio = self.plant_ratio(img)
        tensor = self.to_tensor(img)
        start = time.perf_counter()
        with self._lock:
            logits = self.session.run(None, {self.input_name: tensor})[0].astype(np.float64)
        probs = (_sigmoid(logits) if self.multi_label else _softmax(logits))[0]
        ms = int((time.perf_counter() - start) * 1000)

        result = self.decide({c: float(p) for c, p in zip(self.classes, probs)})
        result["inference_ms"] = ms
        result["plant_ratio"] = round(ratio, 3)
        result["looks_like_leaf"] = ratio >= MIN_PLANT_RATIO.get(self.plant, 0.12)

        if not result["looks_like_leaf"]:
            # The model would still output numbers for a face or a table, so we do not trust them.
            result.update(
                status="uncertain",
                detected=[],
                advice=[],
                message=(f"This does not look like a {self.name.lower()} leaf. Please upload a clear, "
                         f"close photo of a single {self.name.lower()} leaf in good light."),
            )
        return result

    # ---- decision logic (CLAUDE.md section 5) ----
    def decide(self, probs: Dict[str, float]) -> dict:
        t = self.threshold
        ranked = sorted(probs.items(), key=lambda cp: -cp[1])
        top_guesses = [{"label": c, "probability": round(p, 4)} for c, p in ranked[:2]]

        if self.multi_label:
            # every disease above the threshold counts (a leaf can have several)
            diseases = [(c, p) for c, p in ranked if c != "healthy" and p >= t]
        else:
            # single-label: only the top class can count, and only if it passes the threshold
            best, best_p = ranked[0]
            diseases = [(best, best_p)] if best != "healthy" and best_p >= t else []
        healthy_p = probs.get("healthy", 0.0)
        healthy_ok = healthy_p >= t and (self.multi_label or ranked[0][0] == "healthy")
        detected = [{"label": c, "probability": round(p, 4)} for c, p in diseases]
        leaf = f"{self.name.lower()} leaf"

        if diseases:
            status = "disease_detected"
            names = ", ".join(self.title(c) for c, _ in diseases)
            message = f"Possible signs of: {names}."
            if healthy_ok:
                message += " The model also gave a high 'healthy' score, so please double-check with a clearer photo."
            advice_labels = [c for c, _ in diseases]
        elif healthy_ok:
            status = "healthy"
            detected = [{"label": "healthy", "probability": round(healthy_p, 4)}]
            message = f"This {leaf} looks healthy."
            advice_labels = ["healthy"]
        else:
            status = "uncertain"
            message = (f"I'm not confident. Please upload a clear, close photo of a single "
                       f"{leaf} in good light.")
            advice_labels = []

        advice = [{"label": c, **self.advice[c]} for c in advice_labels if c in self.advice]
        return {
            "plant": self.plant,
            "status": status,
            "detected": detected,
            "top_guesses": top_guesses,
            "probabilities": {c: round(p, 4) for c, p in probs.items()},
            "threshold": round(t, 4),
            "multi_label": self.multi_label,
            "message": message,
            "advice": advice,
        }

    def title(self, label: str) -> str:
        return self.advice.get(label, {}).get("title", label.replace("_", " ").capitalize())

    def info(self) -> dict:
        """Short description of this plant model, for GET /plants."""
        return {
            "plant": self.plant,
            "name": self.name,
            "classes": self.classes,
            "class_titles": {c: self.title(c) for c in self.classes},
            "threshold": round(self.threshold, 4),
            "multi_label": self.multi_label,
            "architecture": self.architecture,
            "test_metrics": {k: round(float(v), 4) for k, v in self.test_metrics.items()},
        }
