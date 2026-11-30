# Multi-stage production Dockerfile for YogaConnect Django API on GCP Cloud Run
FROM python:3.12-slim

# Prevent Python from writing .pyc files and enable unbuffered output
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1
ENV PORT=8080

# Install system dependencies required for psycopg2, pillow, and image processing
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libpq-dev \
    libjpeg-dev \
    zlib1g-dev \
    curl \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Install Python requirements
COPY requirements.txt /app/
RUN pip install --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt

# Copy project source code
COPY . /app/

# Collect static files into STATIC_ROOT using whitenoise
RUN python manage.py collectstatic --noinput || true

# Cloud Run defaults to listening on port 8080
EXPOSE 8080

# Run migrations automatically at container start to ensure all DB tables exist, then launch Gunicorn
CMD sh -c "python manage.py migrate --noinput && exec gunicorn --bind 0.0.0.0:${PORT} --workers 2 --threads 4 --timeout 120 yogaconnect.wsgi:application"
