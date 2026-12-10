# LeafGuard – leaf disease detection for apple, mango and lemon

Course project for **CS455 Deep Learning**. Choose a plant, upload a photo of one leaf, and a deep-learning model trained for that plant tells you which disease or pest it sees, how sure it is, and what you can do.

| Plant | Model | Task | Classes | Test mAP | Macro F1 |
|---|---|---|---|---|---|
| Apple | MobileNetV3-Large | multi-label (sigmoid) | 6 | 0.966 | 0.921 |
| Mango | EfficientNet-B0 | single-label (softmax) | 8 | 0.999 | 0.987 |
| Lemon | MobileNetV3-Large | single-label (softmax) | 18 | 0.903 | 0.856 |

All three models were trained in Google Colab with the same pipeline: leak-free split with perceptual-hash groups (70/15/15), augmentation, a custom CNN baseline against pretrained models, 12 ablation experiments, a validation-tuned threshold, and one final test run. The notebooks are in `reports/<plant>/`.

## Folder structure

```
backend/            FastAPI server (Python)
  app/              main.py (routes), model_service.py (preprocess + predict), advice.py, config.py, schemas.py
  models/<plant>/   model_scripted.pt (TorchScript) + model_config.json
  tests/            pytest tests and test photos
frontend/           Next.js website (TypeScript + Tailwind)
reports/<plant>/    Colab notebook, graphs and tables for the report
test_local.py       small script to test the apple model on your own photos
```

## Run it locally (Windows)

You need **Python 3.11+** and **Node.js LTS**.

**First time only**

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install torch --index-url https://download.pytorch.org/whl/cpu
pip install -r requirements.txt

cd ..\frontend
npm install
```

**Every time: two terminals**

Terminal 1 – backend:
```powershell
cd backend
.venv\Scripts\activate
uvicorn app.main:app --reload --port 8000
```

Terminal 2 – frontend:
```powershell
cd frontend
npm run dev
```

Open http://localhost:3000. The API docs are at http://localhost:8000/docs.

If PowerShell says "running scripts is disabled", run once: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.

The frontend reads the API address from `frontend/.env.local` (`NEXT_PUBLIC_API_URL=http://localhost:8000`); without the file it uses that address by default.

## API

- `GET /health` – status, default plant, list of plants
- `GET /plants` – classes, threshold and test metrics of every model
- `POST /predict` – form fields `file` (JPG/PNG/WebP, max 8 MB) and `plant` (`apple`, `mango` or `lemon`)

## Tests

```powershell
cd backend
.venv\Scripts\activate
python -m pytest -q
```

## Limitations

- Each model only knows its own plant. Choose the right plant first; a wrong choice gives confident but wrong answers.
- The "is this a leaf?" check is a simple colour test, not a model. Green landscapes can pass it, and dry or brown leaves can fail it (the app then offers to show the model's guess anyway).
- Blurry, dark or very zoomed-out photos reduce accuracy.
- This is a student project, not a replacement for an agriculture expert.
