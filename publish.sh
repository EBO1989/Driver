#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "$0")"
project=driver-ebo
app=1:874083503586:web:1598bf9f7d3a8a07f47dbb
echo "Preparing Driver EBO, release 44"
if [[ ${3:-} == --local-check ]]; then
    python3 install.py "$1" "$2" "$project" "$app" --local-check
    echo "Local check complete. Nothing published."
    exit 0
fi
[[ $# -eq 2 ]] || { echo "Usage: bash publish.sh 'operator name' 'email' [--local-check]"; exit 1; }
command -v firebase >/dev/null && command -v gcloud >/dev/null || { echo "Use Google Cloud Shell."; exit 1; }
python3 install.py "$1" "$2" "$project" "$app"
firebase deploy --only firestore:rules,hosting --project "$project"
echo "Driver EBO 44 published. https://driver-ebo.web.app/"
