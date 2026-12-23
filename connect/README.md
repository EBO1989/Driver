# GitHub to Google connection

`.github/workflows/publish.yml` publishes the site driver-ebo to Firebase Hosting. No key or secret is stored anywhere:
for each run GitHub issues a short-lived identity token, and Google exchanges it for access that lasts up to an hour.

**Who can publish.** Google accepts only runs of `publish.yml` as it is on `main` in this repository (matched by its
numeric id), started by hand. Starting a run needs write access to the repository. Forks and pull requests are refused.

**What it can do.** The account `github-publisher@driver-ebo.iam.gserviceaccount.com` can manage the website files and
read the database rules. It has no role that reads or changes user data, sign-ins or billing.

**Setup.** The owner runs `setup.sh` once in Google Cloud Shell. It can be run again safely.

**Publishing.** Run the workflow with `action` (`check`, `preview`, `live`, `rollback`), `version` and the full `commit`
that holds `publishNN.py`. `check` only reads. Run `preview` before `live`. Logs are public.

**Database rules.** `live` is refused unless the live rules match the fingerprint in `guard.py`.
When the rules are changed on purpose, run `check` and update the fingerprint.

**Turning it off.** In Cloud Shell:
`gcloud iam service-accounts disable github-publisher@driver-ebo.iam.gserviceaccount.com --project=driver-ebo`
