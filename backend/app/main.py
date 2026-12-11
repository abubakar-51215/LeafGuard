"""FastAPI app: GET /health, GET /plants and POST /predict (form fields: file, plant)."""
import io
from contextlib import asynccontextmanager

from typing import List

from fastapi import FastAPI, File, Form, HTTPException, Request, UploadFile
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from PIL import Image, UnidentifiedImageError
from starlette.exceptions import HTTPException as StarletteHTTPException

from .config import ALLOWED_TYPES, CORS_ORIGIN_REGEX, CORS_ORIGINS, DEFAULT_PLANT, MAX_UPLOAD_BYTES, MAX_UPLOAD_MB, PLANTS
from .model_service import ModelService
from .schemas import HealthResponse, PlantInfo, PredictResponse

services: dict = {}  # plant name -> ModelService, one per plant in config.PLANTS


@asynccontextmanager
async def lifespan(_: FastAPI):
    for plant in PLANTS:  # load every model once at startup
        services[plant] = ModelService(plant)
    yield
    services.clear()


app = FastAPI(title="LeafGuard API", version="1.0.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_origin_regex=CORS_ORIGIN_REGEX,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


# Every error is returned as {"detail": "..."} JSON.
@app.exception_handler(StarletteHTTPException)
async def http_error(_: Request, exc: StarletteHTTPException):
    return JSONResponse({"detail": str(exc.detail)}, status_code=exc.status_code)


@app.exception_handler(RequestValidationError)
async def validation_error(_: Request, __: RequestValidationError):
    return JSONResponse({"detail": "Please send an image in the form field 'file'."}, status_code=400)


@app.exception_handler(Exception)
async def unexpected_error(_: Request, __: Exception):
    return JSONResponse({"detail": "Something went wrong on the server. Please try again."}, status_code=500)


@app.get("/", include_in_schema=False)
def root() -> dict:
    return {"name": "LeafGuard API", "status": "ok", "docs": "/docs", "health": "/health"}


@app.get("/health", response_model=HealthResponse)
def health() -> dict:
    s = services[DEFAULT_PLANT]
    return {"status": "ok", "model": s.plant, "classes": s.classes,
            "threshold": round(s.threshold, 4), "plants": list(services)}


@app.get("/plants", response_model=List[PlantInfo])
def plants() -> list:
    return [s.info() for s in services.values()]


@app.post("/predict", response_model=PredictResponse)
async def predict(file: UploadFile = File(...), plant: str = Form(DEFAULT_PLANT)) -> dict:
    plant = plant.strip().lower()
    if plant not in services:
        raise HTTPException(400, f"Unknown plant '{plant}'. Choose one of: {', '.join(services)}.")
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(415, "Unsupported file type. Please upload a JPG, PNG or WebP image.")

    # Read at most limit+1 bytes so huge files are rejected without loading everything.
    data = await file.read(MAX_UPLOAD_BYTES + 1)
    if len(data) > MAX_UPLOAD_BYTES:
        raise HTTPException(413, f"Image is too large. Maximum size is {MAX_UPLOAD_MB} MB.")

    try:
        Image.open(io.BytesIO(data)).verify()  # is it really an image?
    except (UnidentifiedImageError, OSError, SyntaxError):
        raise HTTPException(400, "This file could not be read as an image.")

    try:
        return services[plant].predict(data)
    except (UnidentifiedImageError, OSError):
        raise HTTPException(400, "This file could not be read as an image.")
    except Exception:
        raise HTTPException(500, "The model failed to analyse this image.")
