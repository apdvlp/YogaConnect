@echo off
REM ==============================================================================
REM YogaConnect GCP Automated Cloud Run & Cloud SQL Deployment Script (Windows)
REM ==============================================================================

set PROJECT_ID=yogaconnect-prod
set REGION=asia-south1
set REPO_NAME=yogaconnect-repo
set BACKEND_SERVICE=yogaconnect-api

echo ==========================================================
echo  Starting GCP Deployment for YogaConnect
echo  Project: %PROJECT_ID% ^| Region: %REGION%
echo ==========================================================

REM 1. Set Project
echo [1/5] Setting GCP project...
call gcloud config set project %PROJECT_ID%

REM 2. Enable Required APIs
echo [2/5] Enabling GCP APIs...
call gcloud services enable run.googleapis.com sqladmin.googleapis.com artifactregistry.googleapis.com cloudbuild.googleapis.com secretmanager.googleapis.com

REM 3. Create Artifact Registry
echo [3/5] Configuring Artifact Registry...
call gcloud artifacts repositories create %REPO_NAME% --repository-format=docker --location=%REGION% 2>nul

REM 4. Build and Push Container
set IMAGE_TAG=%REGION%-docker.pkg.dev/%PROJECT_ID%/%REPO_NAME%/backend:latest
echo [4/5] Building and pushing Docker container...
call gcloud builds submit --tag %IMAGE_TAG% ./backend

REM 5. Deploy to Cloud Run
echo [5/5] Deploying backend to Google Cloud Run...
call gcloud run deploy %BACKEND_SERVICE% --image %IMAGE_TAG% --platform managed --region %REGION% --allow-unauthenticated --port 8080 --set-env-vars "DJANGO_DEBUG=False,ALLOWED_HOSTS=*"

echo ==========================================================
echo  Deployment complete! Check Cloud Run console for your live URL.
echo ==========================================================
pause
