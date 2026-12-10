"""LeafGuard - local test script.
Put these 3 things in ONE folder:  test_local.py, model_scripted.pt, model_config.json
Run:  python test_local.py path/to/apple_leaf.jpg  [more images...]
Install once:  pip install torch torchvision pillow numpy
"""
import json, sys
from pathlib import Path
import numpy as np
import torch
from PIL import Image

HERE = Path(__file__).parent
cfg = json.loads((HERE / "model_config.json").read_text())
CLASSES   = cfg["classes"]
THRESHOLD = float(cfg.get("threshold", 0.5))
SIZE      = int(cfg.get("input_size", 320))
MEAN      = np.array(cfg.get("mean", [0.485, 0.456, 0.406]), dtype=np.float32)
STD       = np.array(cfg.get("std",  [0.229, 0.224, 0.225]), dtype=np.float32)

model = torch.jit.load(str(HERE / "model_scripted.pt"), map_location="cpu").eval()

def preprocess(path):
    img = Image.open(path).convert("RGB")
    img.thumbnail((512, 512))                       # same as training cache step
    img = img.resize((SIZE, SIZE), Image.BILINEAR)
    x = np.asarray(img, dtype=np.float32) / 255.0   # 0..1
    x = (x - MEAN) / STD                            # normalise
    return torch.from_numpy(x).permute(2, 0, 1).unsqueeze(0)  # 1x3xHxW

@torch.no_grad()
def predict(path):
    probs = torch.sigmoid(model(preprocess(path)))[0].numpy()
    found = [c for c, p in zip(CLASSES, probs) if p >= THRESHOLD]
    return probs, found

if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit("Usage: python test_local.py image1.jpg [image2.jpg ...]")
    for p in sys.argv[1:]:
        probs, found = predict(p)
        print(f"\n=== {p}")
        for c, pr in sorted(zip(CLASSES, probs), key=lambda t: -t[1]):
            bar = "#" * int(pr * 30)
            print(f"  {c:20s} {pr:5.2f}  {bar}{'  <-- detected' if pr >= THRESHOLD else ''}")
        print("  RESULT:", ", ".join(found) if found else
              "nothing above threshold (not an apple leaf, or unclear image)")
