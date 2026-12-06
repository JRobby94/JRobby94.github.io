# Jacob Robinson – Dev Portfolio (v1)

100% free: plain static files, no server, no API keys, no visitor sign-in.
The chatbot runs in the visitor's browser and answers only from `data/portfolio.json`.

## Files
- `index.html`, `styles.css`, `app.js` – the site and chatbot
- `data/portfolio.json` – ALL content (projects, skills, timeline). Edit this one file to update the site and the chatbot together.

## Preview locally
```
cd portfolio-site
python -m http.server 8000
# open http://localhost:8000
```
(Opening index.html directly by double-click won't load the JSON; use the command above.)

## Publish free on GitHub Pages (recommended, ~5 min)
Link will be `https://jrobby94.github.io/` and it doubles as proof of your GitHub.
1. On GitHub, create a **public** repo named exactly `JRobby94.github.io` (free Pages needs a public repo).
2. Upload everything in this folder (Add file → Upload files), keep the `data/` folder.
3. Repo → Settings → Pages → Source: "Deploy from a branch", branch `main`, folder `/ (root)` → Save.
4. Wait ~1 minute, then open `https://jrobby94.github.io/`.

Alternative, no GitHub: Netlify Drop (app.netlify.com/drop) – drag this folder in; free account keeps the link live.

Optional: a custom domain (e.g. jacobrobinson.dev) is the only thing that costs money (~$12/yr). Not needed.

## Filling gaps
Search `portfolio.json` for `needsInput`. Timeline entries marked `"needsInput": true` stay hidden until you fill them in and remove that flag.
