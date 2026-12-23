# Echo landing v1.1

Original Figma Make export, adapted for local development and GitHub Pages.

## Local development

- Install Node.js 24 and run `npm install`.
- Run `npm run dev`, open http://localhost:5173.
- Editing src/App.tsx, src/index.css or src/Waitlist.tsx hot-reloads the page.
- Local test signups are saved in .local-data/waitlist.jsonl (ignored by Git).
- Production uses VITE_WAITLIST_ENDPOINT, an HTTPS endpoint accepting JSON {email, consent} and returning HTTP 2xx only after persisting the signup. Without an endpoint the form does not report success.
- In GitHub, set Settings → Secrets and variables → Actions → Variables → VITE_WAITLIST_ENDPOINT to the endpoint URL; redeploy.

## Deployment

GitHub Actions builds and publishes dist using GitHub Pages. Custom domain: eecho.ru.
