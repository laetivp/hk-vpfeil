
HK MINI-APP – by Laetitia
=========================

Files:
- index.html
- assets/style.css
- assets/app.js
- assets/data.json
- assets/hero.jpg

How to open:
- Double-click index.html (desktop) or host the folder (e.g., with VS Code Live Server) and open on phone.
- On iPhone: share > Add to Home Screen for app-like icon.

Apple Maps:
- All map buttons open maps.apple.com with your place query.

Journal:
- Notes are saved locally in the browser (localStorage). They do NOT sync.

Admin mode:
- Click the lock icon (top-right) > enter PIN (default 2580 — change in assets/app.js).
- You can edit the JSON, then Validate & Save (saves to localStorage).
- Export JSON to share/backup.
- To make changes permanent in files, also replace assets/data.json.

Customization:
- Colors in assets/style.css (variables at top).
- Add a few photos to assets/ and reference them in your JSON if you wish (add an "photo":"./assets/your.jpg" to an item and extend the HTML template in app.js to render it).

Tip:
- If you want true offline/PWA behavior, serve over HTTPS and add a service worker.
