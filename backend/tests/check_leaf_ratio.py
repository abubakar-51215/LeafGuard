"""Prints the "plant colour" share of any images, so you can tune MIN_PLANT_RATIO.

Run from backend/:
    .\\.venv\\Scripts\\python tests\\check_leaf_ratio.py path\\to\\photo1.jpg path\\to\\photo2.jpg
Leaf photos should be well above the limit, selfies / walls / tables well below it.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.config import MIN_PLANT_RATIO  # noqa: E402
from app.model_service import ModelService  # noqa: E402

if len(sys.argv) < 2:
    sys.exit("Usage: python tests\\check_leaf_ratio.py image1.jpg [image2.jpg ...]")

print(f"Limit (MIN_PLANT_RATIO) = {MIN_PLANT_RATIO}\n")
for p in sys.argv[1:]:
    ratio = ModelService.plant_ratio(ModelService.open_image(Path(p).read_bytes()))
    verdict = "LEAF-LIKE" if ratio >= MIN_PLANT_RATIO else "NOT a leaf"
    print(f"{ratio:6.3f}  {verdict:10s}  {p}")
