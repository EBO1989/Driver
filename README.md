# Driver EBO 71
Built Firebase Hosting files for version 71 (not client source). Publish from Google Cloud Shell:

    python3 publish71.py preview
    python3 publish71.py live
    python3 publish71.py rollback

The tool keeps the other live files and Hosting settings. Do not deploy site/ on its own: it is not a complete site.
The public web key is restored at publish time. The private worker, rules and data are not included.
