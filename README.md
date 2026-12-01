# Wedding Community Board

A guest-facing board for the wedding: guests browse and submit to three
sections themselves, no admin entry required.

- **รวมคนโสด (Singles)** — single guests post a profile to meet people at the event
- **ฝากร้าน (Shop)** — guests who run a business plug it, with contact links
- **อวยพร (Wish)** — well-wishes for the couple, with an optional photo

## Stack

- Frontend: React + TypeScript + Vite + Tailwind CSS + Axios + React Router, deployed to GitHub Pages
- Backend: Google Apps Script (`/google-apps-script`), reading/writing Google Sheets and storing photos in Google Drive

## Repo layout

```
src/                    React app
google-apps-script/     Apps Script backend — see SETUP.md to deploy it
.github/workflows/      CI: builds and publishes to GitHub Pages on push to main
```

## Getting started

1. Set up the backend first — follow `google-apps-script/SETUP.md` and get
   a deployed Web App URL.
2. `cp .env.example .env.local` and paste that URL into `VITE_API_URL`.
3. `npm install`
4. `npm run dev`

## Deploying the frontend

Two ways — pick one:

- **GitHub Actions (recommended):** push to `main`. The workflow in
  `.github/workflows/deploy.yml` builds and publishes automatically. Set
  the Apps Script URL once as a repo variable: **Settings > Secrets and
  variables > Actions > Variables > New variable**, name `VITE_API_URL`.
  Also turn on Pages once: **Settings > Pages > Source: GitHub Actions**.
- **Manual:** `npm run deploy` (uses the `gh-pages` package to push
  `dist/` to a `gh-pages` branch). Needs Pages source set to that branch
  instead.

`vite.config.ts` assumes the repo is named `DashBoardPhilBabeWedding`
(GitHub Pages project sites are served from `/<repo-name>/`) — update the
`base` there if you rename the repo.

## Notes

- `src/Main.java`, `.idea/`, `DashBoardWedding.iml` are a leftover default
  IntelliJ Java scaffold from before this project existed — unrelated to
  this stack, left in place untouched.
