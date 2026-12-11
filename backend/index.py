"""Entry point for Vercel (it looks for a file named index.py with a variable called `app`).

Locally you can still run:  uvicorn app.main:app --reload --port 8000
"""
from app.main import app  # noqa: F401
