# LeafGuard API – runs on Hugging Face Spaces (Docker) or any Docker host.
FROM python:3.12-slim

# Hugging Face runs the container as user 1000
RUN useradd -m -u 1000 user
WORKDIR /home/user/app

# The models run with ONNX Runtime (models/<plant>/model.onnx), PyTorch is not needed.
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY --chown=user app ./app
COPY --chown=user models ./models
USER user

# Hugging Face Spaces expects port 7860
ENV PORT=7860
EXPOSE 7860
CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT}"]
