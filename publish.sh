#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "$0")"
project=driver-ebo
app=1:874083503586:web:1598bf9f7d3a8a07f47dbb
echo "Preparing Driver EBO, release 44"
firebase apps:sdkconfig WEB "$app" --project "$project" --json | python3 install.py "$1" "$2" "$project" "$app"
firebase deploy --only firestore:rules,hosting --project "$project"
echo "Driver EBO 44 published. https://driver-ebo.web.app/"
