#!/usr/bin/env bash
# One-time GCP setup for Zelybra production deployment.
# Run this ONCE manually before the first Cloud Build / GitHub Actions deploy.
#
# Prerequisites:
#   - gcloud CLI installed and authenticated (gcloud auth login)
#   - Billing enabled on the GCP project
#   - Project ID exported: export PROJECT_ID=your-project-id

set -euo pipefail

echo "==> Setting active project to $PROJECT_ID"
gcloud config set project "$PROJECT_ID"

# ── Enable required APIs ──────────────────────────────────────────────────────
echo "==> Enabling GCP APIs..."
gcloud services enable \
  run.googleapis.com \
  artifactregistry.googleapis.com \
  cloudbuild.googleapis.com \
  secretmanager.googleapis.com

# ── Create Artifact Registry repo (asia-south1 = Mumbai) ─────────────────────
echo "==> Creating Artifact Registry repository..."
gcloud artifacts repositories create zelybra \
  --repository-format=docker \
  --location=asia-south1 \
  --description="Zelybra container images" || echo "Repository already exists, skipping."

# ── Create Secret Manager secrets ────────────────────────────────────────────
# IMPORTANT: replace the placeholder values before running!
echo "==> Creating Secret Manager secrets..."

create_secret() {
  local name="$1"
  local value="$2"
  if gcloud secrets describe "$name" &>/dev/null; then
    echo "    $name already exists, adding new version..."
    echo -n "$value" | gcloud secrets versions add "$name" --data-file=-
  else
    echo "    Creating $name..."
    echo -n "$value" | gcloud secrets create "$name" --data-file=-
  fi
}

# !! REPLACE THESE VALUES before running !!
create_secret "DATABASE_URL"               "postgresql://user:pass@ep-xxx.ap-southeast-1.aws.neon.tech/neondb?sslmode=require"
create_secret "BETTER_AUTH_SECRET"         "$(openssl rand -base64 32)"
create_secret "BETTER_AUTH_URL"            "https://api.zelybra.com"
create_secret "FRONTEND_URL"               "https://zelybra.com"
create_secret "NEXT_PUBLIC_APP_URL"        "https://zelybra.com"
create_secret "RAZORPAY_KEY_ID"            "rzp_live_REPLACE_ME"
create_secret "RAZORPAY_KEY_SECRET"        "REPLACE_ME"
create_secret "RAZORPAY_WEBHOOK_SECRET"    "REPLACE_ME"
create_secret "NEXT_PUBLIC_RAZORPAY_KEY_ID" "rzp_live_REPLACE_ME"
create_secret "MSG91_AUTH_KEY"             "REPLACE_ME"
create_secret "MSG91_TEMPLATE_ID"          "REPLACE_ME"
create_secret "GOOGLE_CLIENT_ID"           "REPLACE_ME.apps.googleusercontent.com"
create_secret "GOOGLE_CLIENT_SECRET"       "REPLACE_ME"
create_secret "R2_ACCOUNT_ID"             "REPLACE_ME"
create_secret "R2_ACCESS_KEY_ID"          "REPLACE_ME"
create_secret "R2_SECRET_ACCESS_KEY"      "REPLACE_ME"
create_secret "R2_BUCKET_NAME"            "zelybra-assets"
create_secret "R2_PUBLIC_URL"             "https://pub-xxx.r2.dev"
create_secret "MEILISEARCH_HOST"          "https://ms-xxx.sfo.meilisearch.io"
create_secret "MEILISEARCH_API_KEY"       "REPLACE_ME"

# ── Grant Cloud Run SA access to all secrets ──────────────────────────────────
echo "==> Getting project number..."
PROJECT_NUMBER=$(gcloud projects describe "$PROJECT_ID" --format="value(projectNumber)")
SA="$PROJECT_NUMBER-compute@developer.gserviceaccount.com"

echo "==> Granting Secret Accessor role to $SA..."
for secret in \
  DATABASE_URL BETTER_AUTH_SECRET BETTER_AUTH_URL FRONTEND_URL NEXT_PUBLIC_APP_URL \
  RAZORPAY_KEY_ID RAZORPAY_KEY_SECRET RAZORPAY_WEBHOOK_SECRET NEXT_PUBLIC_RAZORPAY_KEY_ID \
  MSG91_AUTH_KEY MSG91_TEMPLATE_ID GOOGLE_CLIENT_ID GOOGLE_CLIENT_SECRET \
  R2_ACCOUNT_ID R2_ACCESS_KEY_ID R2_SECRET_ACCESS_KEY R2_BUCKET_NAME R2_PUBLIC_URL \
  MEILISEARCH_HOST MEILISEARCH_API_KEY; do
  gcloud secrets add-iam-policy-binding "$secret" \
    --member="serviceAccount:$SA" \
    --role="roles/secretmanager.secretAccessor" \
    --quiet
done

# ── Grant Cloud Build SA permissions ─────────────────────────────────────────
CB_SA="$PROJECT_NUMBER@cloudbuild.gserviceaccount.com"
echo "==> Granting Cloud Run Developer to Cloud Build SA..."
gcloud projects add-iam-policy-binding "$PROJECT_ID" \
  --member="serviceAccount:$CB_SA" \
  --role="roles/run.developer" \
  --quiet

gcloud projects add-iam-policy-binding "$PROJECT_ID" \
  --member="serviceAccount:$CB_SA" \
  --role="roles/iam.serviceAccountUser" \
  --quiet

# ── Create Cloudflare R2 cache bucket for Next.js ISR ─────────────────────────
echo ""
echo "==> Manual step: Create R2 bucket 'zelybra-next-cache' in the Cloudflare dashboard"
echo "    https://dash.cloudflare.com -> R2 -> Create bucket"

# ── Connect Cloud Build to GitHub ─────────────────────────────────────────────
echo ""
echo "==> Done! Next steps:"
echo "    1. Connect Cloud Build to your GitHub repo in the GCP Console"
echo "       https://console.cloud.google.com/cloud-build/triggers"
echo "    2. Create a trigger for main branch changes to apps/api/**"
echo "    3. Update cloudbuild.yaml PROJECT_ID references if needed"
echo "    4. For GitHub Actions: set repository secrets:"
echo "       GCP_WORKLOAD_IDENTITY_PROVIDER, GCP_SERVICE_ACCOUNT, GCP_PROJECT_ID"
echo "       CLOUDFLARE_API_TOKEN, API_URL, APP_URL, RAZORPAY_KEY_ID_PUBLIC"
echo ""
echo "==> GCP setup complete!"
