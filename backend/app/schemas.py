"""Response shapes (the API contract)."""
from typing import Dict, List, Literal

from pydantic import BaseModel


class Detection(BaseModel):
    label: str
    probability: float


class AdviceItem(BaseModel):
    label: str
    title: str
    what_it_is: str
    what_to_do: List[str]


class HealthResponse(BaseModel):
    status: str
    model: str            # default plant (apple), kept for the old contract
    classes: List[str]
    threshold: float
    plants: List[str] = []  # all plants the API can analyse


class PlantInfo(BaseModel):
    plant: str
    name: str
    classes: List[str]
    class_titles: Dict[str, str]
    threshold: float
    multi_label: bool     # True = sigmoid (several diseases at once), False = softmax (one class)
    architecture: str
    test_metrics: Dict[str, float]


class PredictResponse(BaseModel):
    plant: str
    status: Literal["disease_detected", "healthy", "uncertain"]
    detected: List[Detection]
    top_guesses: List[Detection]  # top-2, used for the "uncertain" case
    probabilities: Dict[str, float]
    threshold: float
    message: str
    advice: List[AdviceItem]
    inference_ms: int
    # Added fields (the old fields above are unchanged):
    looks_like_leaf: bool = True  # False when the photo has almost no plant colours
    plant_ratio: float = 0.0      # share of green/plant-coloured pixels, 0..1
    multi_label: bool = True      # False for mango/lemon (softmax, exactly one class)
