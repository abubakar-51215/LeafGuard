# LeafGuard – leaf disease detection for apple, mango and lemon

Course project for **CS455 Deep Learning**. Choose a plant, upload a photo of one leaf, and a deep-learning model trained for that plant tells you which disease or pest it sees, how sure it is, and what you can do.

**Live demo:** https://leafguard-omega.vercel.app · **API:** https://leafguard-api-eta.vercel.app/docs

| Plant | Model | Task | Classes | Test mAP | Macro F1 |
|---|---|---|---|---|---|
| Apple | MobileNetV3-Large | multi-label (sigmoid) | 6 | 0.966 | 0.921 |
| Mango | EfficientNet-B0 | single-label (softmax) | 8 | 0.999 | 0.987 |
| Lemon | MobileNetV3-Large | single-label (softmax) | 18 | 0.903 | 0.856 |

All three models were trained in Google Colab with the same pipeline: leak-free split with perceptual-hash groups (70/15/15), augmentation, a custom CNN baseline against pretrained models, 12 ablation experiments, a validation-tuned threshold, and one final test run. The notebooks are in `reports/<plant>/`.

## Screenshots

Taken on the live site; the results come from the deployed API with the test photos in `backend/tests/`.

![Home page](docs/screenshots/01-home.png)

| Apple – rust (multi-label) | Mango – healthy | Lemon – citrus canker |
|---|---|---|
| ![Apple result](docs/screenshots/02-result-apple.png) | ![Mango result](docs/screenshots/03-result-mango.png) | ![Lemon result](docs/screenshots/04-result-lemon.png) |

| How it works | Phone |
|---|---|
| ![About page](docs/screenshots/05-about.png) | <img src="docs/screenshots/06-mobile.png" alt="Phone view" width="300"> |

## Group Members & Work Division

| Name | Roll No | Assigned Work |
|---|---|---|
| **Ahmad Ijaz** | 233566 | Deep Learning pipeline, dataset splitting & augmentation, training/evaluation of Apple, Mango & Lemon models, ablation experiments, and Colab notebooks (`reports/`) |
| **Abubakar** | 233534 | FastAPI backend (`backend/app/`), TorchScript model inference (`model_service.py`), disease advice logic (`advice.py`), Docker setup, and backend tests (`backend/tests/`) |
| **M Umer** | 233538 | Next.js frontend (`frontend/`), Tailwind CSS UI, image upload & prediction results interface, and free cloud deployment (Vercel + Hugging Face Spaces) |

## Folder structure

```
backend/            FastAPI server (Python)
  app/              main.py (routes), model_service.py (preprocess + predict), advice.py, config.py, schemas.py
  models/<plant>/   model.onnx (used by the server) + model_scripted.pt (TorchScript original) + model_config.json
  tools/            export_onnx.py: makes model.onnx from model_scripted.pt
  tests/            pytest tests and test photos
  index.py          entry point for Vercel (vercel.json, .python-version, .vercelignore belong to it)
frontend/           Next.js website (TypeScript + Tailwind)
reports/<plant>/    Colab notebook, graphs and tables for the report
docs/screenshots/   screenshots used in this README
test_local.py       small script to test the apple model on your own photos
```

## Run it locally (Windows)

You need **Python 3.12** and **Node.js LTS**. PyTorch is **not** needed: the server runs the models with ONNX Runtime.

**First time only**

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements-dev.txt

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

## Deploy online (free)

Both parts run on the free Vercel **Hobby** plan, as two Vercel projects made from this one repository:

```
browser  ->  Vercel project "leafguard" (frontend/)  ->  Vercel project "leafguard-api" (backend/, FastAPI)
```

The models run with ONNX Runtime instead of PyTorch: PyTorch alone is ~500 MB, more than Vercel allows
for a Python function (500 MB), ONNX Runtime is ~50 MB and gives the same predictions.
Vercel accepts uploads up to 4.5 MB, so the website shrinks photos above 4 MB before sending them
(the server shrinks every photo to 512 px anyway, so the result does not change).

Live: https://leafguard-omega.vercel.app (API: https://leafguard-api-eta.vercel.app)

**1. Backend**

1. On https://vercel.com log in with GitHub -> **Add New... -> Project** -> **Import** this repository.
2. **Project Name:** `leafguard-api`. **Root Directory:** click **Edit**, choose `backend`, **Continue**. Framework is detected as **FastAPI**.
3. **Deploy**. Test: `https://<project>.vercel.app/health` must show `"status":"ok"`.

**2. Frontend**

1. **Add New... -> Project** -> import the **same** repository again.
2. **Project Name:** `leafguard`. **Root Directory:** `frontend` (Next.js is detected).
3. **Environment Variables:** Key `NEXT_PUBLIC_API_URL`, Value = the backend address from step 1, e.g. `https://leafguard-api-eta.vercel.app` (no `/` at the end).
4. **Deploy**. If you change the variable later, redeploy (Deployments -> ⋯ -> Redeploy): its value is built into the website.

Every `*.vercel.app` address is already allowed by the backend (CORS). For your own domain add a variable
`CORS_ORIGINS=https://your-domain.com` in the backend project (Settings -> Environment Variables) and redeploy it.

Both projects are connected to this GitHub repository: every push to `main` deploys the website and the API again
automatically (Vercel builds only the folder set as Root Directory). Pushes to other branches get preview addresses.

From the command line instead: `npx vercel login`, then in `backend/` and in `frontend/` run `npx vercel deploy --prod`.

The `backend/Dockerfile` still works for any Docker host (no PyTorch inside either).

## API

- `GET /` – short status and links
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
