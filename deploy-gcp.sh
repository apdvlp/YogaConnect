#!/usr/bin/env bash
# ==============================================================================
# YogaConnect GCP Automated Cloud Run & Cloud SQL Deployment Script
# ==============================================================================
set -e

# Configuration Variables - Replace with your own details
PROJECT_ID=${GCP_PROJECT_ID:-"yogaconnect-prod"}
REGION=${GCP_REGION:-"asia-south1"}
DB_INSTANCE_NAME=${DB_INSTANCE:-"yogaconnect-db"}
DB_NAME="yogaconnect_db"
DB_USER="yogaconnect_admin"
REPO_NAME="yogaconnect-repo"
BACKEND_SERVICE="yogaconnect-api"

echo "=========================================================="
echo " Starting GCP Deployment for YogaConnect"
echo " Project: $PROJECT_ID | Region: $REGION"
echo "=========================================================="

# 1. Authenticate & Set Active Project
echo "[1/6] Setting GCP project..."
gcloud config set project "$PROJECT_ID"

# 2. Enable Required APIs
echo "[2/6] Enabling required GCP APIs..."
gcloud services enable \
    run.googleapis.com \
    sqladmin.googleapis.com \
    artifactregistry.googleapis.com \
    cloudbuild.googleapis.com \
    secretmanager.googleapis.com

# 3. Create Artifact Registry if not exists
echo "[3/6] Configuring Artifact Registry..."
if ! gcloud artifacts repositories describe "$REPO_NAME" --location="$REGION" >/dev/null 2>&1; then
    gcloud artifacts repositories create "$REPO_NAME" \
        --repository-format=docker \
        --location="$REGION" \
        --description="YogaConnect Docker Repository"
fi

# 4. Build and Push Backend Container Image
IMAGE_TAG="$REGION-docker.pkg.dev/$PROJECT_ID/$REPO_NAME/backend:latest"
echo "[4/6] Building backend container image via Cloud Build..."
gcloud builds submit --tag "$IMAGE_TAG" ./backend

# 5. Deploy Backend to Cloud Run
echo "[5/6] Deploying Django API to Cloud Run..."
gcloud run deploy "$BACKEND_SERVICE" \
    --image "$IMAGE_TAG" \
    --platform managed \
    --region "$REGION" \
    --allow-unauthenticated \
    --port 8080 \
    --set-env-vars "DJANGO_DEBUG=False,ALLOWED_HOSTS=*"

# Fetch Backend Service URL
API_URL=$(gcloud run services describe "$BACKEND_SERVICE" --platform managed --region "$REGION" --format 'value(status.url)')

echo "=========================================================="
echo " Backend deployed successfully!"
echo " Cloud Run API URL: $API_URL"
echo ""
echo " Next Steps for Frontend:"
echo " 1. Set VITE_API_BASE_URL=$API_URL/api in frontend/.env"
echo " 2. Run 'npm run build' inside frontend/"
echo " 3. Deploy frontend using Firebase Hosting: 'firebase deploy --only hosting'"
echo "=========================================================="
