# Scorebord

- `index.html`: invoer voor begeleiders (PIN in `app.js`, standaard 1234)
- `board.html`: publiek scorebord voor tv/beamer

## Live zetten (gratis, ±10 min)
1. https://console.firebase.google.com → nieuw project → **Realtime Database** aanmaken (regels voor het evenement: `{"rules":{".read":true,".write":true}}`).
2. Projectinstellingen → Web-app toevoegen → kopieer `firebaseConfig` (met `databaseURL`) in `FIREBASE_CONFIG` in `app.js`.
3. Upload de map naar Netlify Drop (https://app.netlify.com/drop) of GitHub Pages. Deel de link met de begeleiders.

Zonder config draait de app in demo-modus (enkel lokaal in één browser).
