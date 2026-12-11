"""Central settings.

Add a new plant by:
  1. dropping a folder `models/<plant>/` with model_scripted.pt + model_config.json,
     then running `python tools/export_onnx.py` (the server reads model.onnx)
  2. adding its name to PLANTS below and its advice to advice.py
"""
import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
MODELS_DIR = BASE_DIR / "models"

# Plants served by the API, in the order the website shows them.
PLANTS = ["apple", "mango", "lemon"]
DEFAULT_PLANT = "apple"  # used when a request does not say which plant

MAX_UPLOAD_MB = 8
MAX_UPLOAD_BYTES = MAX_UPLOAD_MB * 1024 * 1024
ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp"}

# "Is this a leaf?" check: minimum share of plant-coloured (green/yellow-green) pixels.
# Photos below this (faces, walls, tables ...) are answered with "not a <plant> leaf".
# Mango and lemon photos in the training data often show one small leaf on a big black or
# white background, so their limit is lower.
MIN_PLANT_RATIO = {"apple": 0.12, "mango": 0.05, "lemon": 0.05}

# Frontend addresses that may call this API.
# Local development is always allowed. For a deployed website add its address in the
# environment variable CORS_ORIGINS, comma separated, e.g. "https://leafguard.vercel.app".
CORS_ORIGINS = ["http://localhost:3000", "http://127.0.0.1:3000"] + [
    o.strip().rstrip("/") for o in os.getenv("CORS_ORIGINS", "").split(",") if o.strip()
]
# Every Vercel address (also preview deployments) is allowed by default. The API has no login
# or cookies, so this is safe. Set CORS_ORIGIN_REGEX to "" to switch it off.
CORS_ORIGIN_REGEX = os.getenv("CORS_ORIGIN_REGEX", r"https://.*\.vercel\.app") or None
