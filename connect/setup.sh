#!/usr/bin/env bash
# One-time setup, run by the owner in Google Cloud Shell. Safe to run again.
# Lets the "Publish" workflow on the main branch of EBO1989/Driver publish the site driver-ebo.
# No key is created, and nothing in the app or its data is changed.
set -euo pipefail

PROJECT=driver-ebo
NUMBER=874083503586
REPO_ID=1497684343
OWNER_ID=223466092
WORKFLOW='EBO1989/Driver/.github/workflows/publish.yml@refs/heads/main'
ACCOUNT="github-publisher@$PROJECT.iam.gserviceaccount.com"
export CLOUDSDK_CORE_DISABLE_PROMPTS=1

trap 'echo; echo "NOT FINISHED. Please send Claude a screenshot of this screen."' ERR

# New Google objects can take a few seconds to become visible.
retry() {
  local n
  for n in 1 2 3 4 5; do "$@" >/dev/null && return 0; sleep 8; done
  return 1
}

echo "1/4 Checking access..."
[ "$(gcloud projects describe "$PROJECT" --format='value(projectNumber)')" = "$NUMBER" ]
gcloud services enable iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com \
  cloudresourcemanager.googleapis.com --project="$PROJECT"

echo "2/4 Creating the publisher..."
gcloud iam service-accounts describe "$ACCOUNT" --project="$PROJECT" >/dev/null 2>&1 ||
  gcloud iam service-accounts create github-publisher --project="$PROJECT" \
    --display-name='GitHub publisher (website only)'
# Website publishing, reading the database rules (not the data), and permission to call these services.
for ROLE in roles/firebasehosting.admin roles/firebaserules.viewer roles/serviceusage.serviceUsageConsumer; do
  retry gcloud projects add-iam-policy-binding "$PROJECT" \
    --member="serviceAccount:$ACCOUNT" --role="$ROLE" --condition=None
done

echo "3/4 Connecting GitHub..."
gcloud iam workload-identity-pools describe github --location=global --project="$PROJECT" >/dev/null 2>&1 ||
  gcloud iam workload-identity-pools create github --location=global --project="$PROJECT" \
    --display-name='GitHub'
MAPPING='google.subject=assertion.sub,attribute.repository_id=assertion.repository_id,attribute.repository_owner_id=assertion.repository_owner_id,attribute.workflow_ref=assertion.workflow_ref,attribute.event_name=assertion.event_name'
CONDITION="assertion.repository_id=='$REPO_ID' && assertion.repository_owner_id=='$OWNER_ID' && assertion.workflow_ref=='$WORKFLOW' && assertion.event_name=='workflow_dispatch'"
VERB=create-oidc
gcloud iam workload-identity-pools providers describe driver --workload-identity-pool=github \
  --location=global --project="$PROJECT" >/dev/null 2>&1 && VERB=update-oidc
retry gcloud iam workload-identity-pools providers "$VERB" driver --workload-identity-pool=github \
  --location=global --project="$PROJECT" \
  --issuer-uri='https://token.actions.githubusercontent.com' \
  --attribute-mapping="$MAPPING" --attribute-condition="$CONDITION"

echo "4/4 Allowing only this repository..."
retry gcloud iam service-accounts add-iam-policy-binding "$ACCOUNT" --project="$PROJECT" \
  --role=roles/iam.workloadIdentityUser --condition=None \
  --member="principalSet://iam.googleapis.com/projects/$NUMBER/locations/global/workloadIdentityPools/github/attribute.repository_id/$REPO_ID"

echo
echo "DONE. The connection is ready."
