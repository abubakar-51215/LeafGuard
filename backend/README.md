---
title: LeafGuard API
emoji: 🍃
colorFrom: green
colorTo: yellow
sdk: docker
app_port: 7860
pinned: false
---

# LeafGuard API (backend)

FastAPI server with three TorchScript models: apple (multi-label), mango and lemon (single-label).
The block above is read by Hugging Face Spaces; on GitHub it is just a small table.

- `GET /health`, `GET /plants`
- `POST /predict` with form fields `file` and `plant` (`apple`, `mango`, `lemon`)
- API docs: `/docs`

Environment variables (optional):

| Name | Meaning |
|---|---|
| `CORS_ORIGINS` | extra website addresses allowed to call the API, comma separated (e.g. `https://leafguard.vercel.app`) |
| `CORS_ORIGIN_REGEX` | allowed address pattern; default allows every `*.vercel.app` address, set to empty to switch off |

Run locally: see the main README in the repository root.
