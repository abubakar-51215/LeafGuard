"""Backend tests. Run from backend/:  python -m pytest -q"""
import io
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from PIL import Image

from app.main import app

HERE = Path(__file__).parent
SCHEMA_KEYS = {"plant", "status", "detected", "top_guesses", "probabilities",
               "threshold", "message", "advice", "inference_ms"}


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:  # runs startup -> model loads once
        yield c


def png_bytes(color=(120, 120, 120), size=(64, 64)) -> bytes:
    buf = io.BytesIO()
    Image.new("RGB", size, color).save(buf, "PNG")
    return buf.getvalue()


def test_health(client):
    r = client.get("/health")
    assert r.status_code == 200
    body = r.json()
    assert body["status"] == "ok" and body["model"] == "apple"
    assert len(body["classes"]) == 6 and abs(body["threshold"] - 0.75) < 0.01
    assert body["plants"] == ["apple", "mango", "lemon"]


def test_plants_list(client):
    r = client.get("/plants")
    assert r.status_code == 200
    info = {p["plant"]: p for p in r.json()}
    assert len(info["apple"]["classes"]) == 6 and info["apple"]["multi_label"] is True
    assert len(info["mango"]["classes"]) == 8 and info["mango"]["multi_label"] is False
    assert len(info["lemon"]["classes"]) == 18 and info["lemon"]["multi_label"] is False
    # every class has a readable title (advice exists for it)
    for p in info.values():
        assert set(p["class_titles"]) == set(p["classes"])


def post(client, name, plant=None, ctype="image/jpeg"):
    data = {"plant": plant} if plant else None
    return client.post("/predict", data=data, files={"file": (name, (HERE / name).read_bytes(), ctype)})


def test_default_plant_is_apple(client):
    body = post(client, "apple_leaf2.jpg").json()
    assert body["plant"] == "apple" and body["detected"][0]["label"] == "rust"


def test_mango_healthy(client):
    body = post(client, "mango_healthy.jpg", "mango").json()
    assert body["plant"] == "mango" and body["multi_label"] is False
    assert len(body["probabilities"]) == 8
    assert abs(sum(body["probabilities"].values()) - 1) < 0.01  # softmax adds up to 100 %
    assert body["status"] == "healthy" and body["looks_like_leaf"] is True
    assert body["advice"][0]["label"] == "healthy"


def test_lemon_canker(client):
    body = post(client, "lemon_citrus_canker.jpg", "lemon").json()
    assert body["plant"] == "lemon" and len(body["probabilities"]) == 18
    assert body["status"] == "disease_detected"
    assert body["detected"] == [d for d in body["detected"] if d["label"] == "citrus_canker"] != []
    assert body["advice"][0]["title"] == "Citrus canker"


def test_brown_leaf_still_returns_probabilities(client):
    # die back leaves are not green, so the leaf check flags them, but the scores are still sent
    body = post(client, "mango_die_back.jpg", "mango").json()
    assert body["looks_like_leaf"] is False
    assert max(body["probabilities"], key=body["probabilities"].get) == "die_back"


def test_unknown_plant_400(client):
    r = post(client, "apple_leaf1.jpg", "banana")
    assert r.status_code == 400 and "banana" in r.json()["detail"]


def test_real_leaf_returns_schema(client):
    data = (HERE / "apple_leaf1.jpg").read_bytes()
    r = client.post("/predict", files={"file": ("leaf.jpg", data, "image/jpeg")})
    assert r.status_code == 200
    body = r.json()
    assert SCHEMA_KEYS <= body.keys()
    assert body["status"] in {"disease_detected", "healthy", "uncertain"}
    assert len(body["probabilities"]) == 6


def test_solid_colour_is_valid(client):
    r = client.post("/predict", files={"file": ("grey.png", png_bytes(), "image/png")})
    assert r.status_code == 200
    assert r.json()["status"] in {"uncertain", "healthy", "disease_detected"}


def test_real_leaf_passes_leaf_check(client):
    data = (HERE / "apple_leaf1.jpg").read_bytes()
    body = client.post("/predict", files={"file": ("leaf.jpg", data, "image/jpeg")}).json()
    assert body["looks_like_leaf"] is True


def test_skin_coloured_photo_is_not_a_leaf(client):
    # a flat skin-tone image must be rejected as "not a leaf", whatever the model says
    skin = png_bytes(color=(224, 172, 140), size=(200, 200))
    body = client.post("/predict", files={"file": ("skin.png", skin, "image/png")}).json()
    assert body["looks_like_leaf"] is False
    assert body["status"] == "uncertain" and body["detected"] == []


def test_wrong_type_415(client):
    r = client.post("/predict", files={"file": ("a.txt", b"hello", "text/plain")})
    assert r.status_code == 415 and "detail" in r.json()


def test_fake_image_400(client):
    r = client.post("/predict", files={"file": ("a.jpg", b"not an image", "image/jpeg")})
    assert r.status_code == 400 and "detail" in r.json()


def test_too_big_413(client):
    big = b"\x00" * (8 * 1024 * 1024 + 10)
    r = client.post("/predict", files={"file": ("big.jpg", big, "image/jpeg")})
    assert r.status_code == 413 and "detail" in r.json()


def test_missing_file_400(client):
    assert client.post("/predict").status_code == 400


def test_cors_allows_localhost_and_vercel(client):
    for origin in ["http://localhost:3000", "https://leafguard-abc123.vercel.app"]:
        r = client.options("/predict", headers={"Origin": origin, "Access-Control-Request-Method": "POST"})
        assert r.headers.get("access-control-allow-origin") == origin


def test_cors_blocks_other_sites(client):
    r = client.options("/predict", headers={"Origin": "https://evil.example.com", "Access-Control-Request-Method": "POST"})
    assert "access-control-allow-origin" not in r.headers
