#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "$0")"
if [[ $# -ne 2 || -z "$1" || "$2" != *@* ]]; then
  echo "Provide the public operator name and support email." >&2
  exit 1
fi
project=driver-ebo
app=1:874083503586:web:1598bf9f7d3a8a07f47dbb
echo "Preparing Firebase Hosting for $project only"
firebase apps:sdkconfig WEB "$app" --project "$project" --json | python3 render.py "$1" "$2" "$project" "$app"
firebase deploy --only hosting --project "$project"
echo "https://driver-ebo.web.app/"
