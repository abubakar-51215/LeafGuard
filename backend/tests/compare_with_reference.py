"""Compares the API with test_local.py on the apple test photos.

test_local.py resizes straight to 320x320. The training notebook (and model_config.json)
first resizes to a 352x352 square and then to 320x320, and the API now follows the config.
So the numbers differ a little (up to ~0.05); the decision (detected classes) must be the same.
Run from backend/:  python tests/compare_with_reference.py
"""
import importlib.util
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
BACKEND = ROOT / "backend"
sys.path.insert(0, str(BACKEND))

# Load the reference script, but point it at the model folder.
spec = importlib.util.spec_from_file_location("ref", ROOT / "test_local.py")
ref = importlib.util.module_from_spec(spec)
src = (ROOT / "test_local.py").read_text().replace(
    "HERE = Path(__file__).parent", f"HERE = Path(r'{BACKEND / 'models' / 'apple'}')")
exec(compile(src, "ref", "exec"), ref.__dict__)

from app.model_service import ModelService  # noqa: E402

svc = ModelService("apple")
worst = 0.0
for name in ["apple_leaf1.jpg", "apple_leaf2.jpg"]:
    path = BACKEND / "tests" / name
    ref_probs, _ = ref.predict(str(path))
    api = svc.predict(path.read_bytes())["probabilities"]
    diff = max(abs(float(r) - api[c]) for c, r in zip(svc.classes, ref_probs))
    same = sorted(c for c, r in zip(svc.classes, ref_probs) if r >= svc.threshold) ==         sorted(c for c in svc.classes if api[c] >= svc.threshold)
    worst = max(worst, diff if same else 1.0)
    print(name, "max diff:", round(diff, 5), "| same decision:", same)
print("PASS" if worst < 0.1 else "FAIL", "worst diff =", round(worst, 4))
