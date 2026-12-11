"""Convert every TorchScript model to ONNX, so the server can run without PyTorch.

Why: PyTorch is ~500 MB, too big for free hosts like Vercel (500 MB limit for Python).
ONNX Runtime is ~50 MB and gives the same numbers.

Run once from backend/ after a model changes (needs torch, onnx, onnxruntime installed):
    pip install torch --index-url https://download.pytorch.org/whl/cpu
    pip install onnx onnxruntime
    python tools/export_onnx.py
It writes models/<plant>/model.onnx next to model_scripted.pt and checks both give the same output.
"""
from pathlib import Path

import numpy as np
import onnxruntime as ort
import torch

MODELS_DIR = Path(__file__).resolve().parent.parent / "models"

for folder in sorted(p for p in MODELS_DIR.iterdir() if (p / "model_scripted.pt").exists()):
    model = torch.jit.load(str(folder / "model_scripted.pt"), map_location="cpu").eval()
    dst = folder / "model.onnx"
    torch.onnx.export(model, (torch.zeros(1, 3, 320, 320),), str(dst), input_names=["input"],
                      output_names=["logits"], opset_version=17, dynamo=False)

    session = ort.InferenceSession(str(dst), providers=["CPUExecutionProvider"])
    worst = 0.0
    for _ in range(5):
        x = torch.randn(1, 3, 320, 320)
        with torch.no_grad():
            expected = model(x).numpy()
        got = session.run(None, {"input": x.numpy()})[0]
        worst = max(worst, float(np.abs(expected - got).max()))
    status = "OK" if worst < 1e-2 else "CHECK THIS MODEL"
    print(f"{folder.name}: {dst.stat().st_size / 1e6:.1f} MB, max logit difference {worst:.1e} -> {status}")
