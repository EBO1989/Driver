# Driver EBO 47
Client source for the Firebase Hosting release. Keep private configuration outside Git.
Restore firebase-web.json from the project, replace __CONTACT_NAME__ and __CONTACT_MAIL__ locally using the authorized contact, and copy the unchanged PNG icons and gate-v44.txt from the previous Hosting release into assets. Run npm install and npm install --prefix service, then node release.mjs. Deploy only Hosting using firebase.release.json. The private service, rules, data and administrator configuration are not included.
The legacy site is on main. Its export stays on the device and must be recovered separately.
