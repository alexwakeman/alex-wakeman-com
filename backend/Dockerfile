FROM python:3.12-slim

ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PIP_NO_CACHE_DIR=1

WORKDIR /app

# Install dependencies from pyproject.toml. Copy the project metadata and the
# package itself, then install.
COPY pyproject.toml README.md ./
COPY app ./app

RUN pip install --upgrade pip && pip install .

EXPOSE 8000

# --proxy-headers + --forwarded-allow-ips='*' so X-Forwarded-For is trusted
# behind Railway's proxy (required for the per-IP rate limiter to see the
# real client IP).
CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000} --proxy-headers --forwarded-allow-ips='*'"]
