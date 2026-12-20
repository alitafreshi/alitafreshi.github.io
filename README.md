# Ali Tafreshi, portfolio

Static site. No build step, no framework. A small `js/main.js` drives the animations; the page is fully readable without it.

## Update
All content is in `index.html`. Edit the text, save, push.
Design tokens (colours, type, spacing) are in `css/tokens.css`; page styles are in `css/site.css`.
The downloadable CV is `assets/Ali-Tafreshi-CV.pdf`. Replace it when the CV changes.

## Deploy on GitHub Pages
1. Create a repository, for example `alitafreshi.github.io`, and push this folder to the `main` branch.
2. In the repository settings open Pages, choose "Deploy from a branch", then `main` and `/ (root)`.
3. The site is served at `https://alitafreshi.github.io/` (no domain needed).
4. When you buy a domain, add a `CNAME` file containing it and set the same domain in Pages settings.

## Check locally
`python3 -m http.server 8000` in this folder, then open http://localhost:8000.
