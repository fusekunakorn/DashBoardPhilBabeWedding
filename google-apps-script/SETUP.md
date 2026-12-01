# Backend setup (Google Apps Script)

This isn't built by CI — Apps Script only runs code pasted into
script.google.com (or pushed with `clasp`, if you set that up separately).
`Code.gs` and `appsscript.json` here are the source of truth; copy them in
by hand when they change.

## 1. Create the Google Sheet

Create a new Google Sheet (any name). This will hold all four sheets:
`Single`, `Shop`, `Wish`, `Setting` — don't create them by hand, step 3 does
it for you.

## 2. Attach the script

In the Sheet: **Extensions > Apps Script**. This opens a script
*bound* to this Sheet, which is what lets the code find it automatically
(no spreadsheet ID needed).

- Replace the default `Code.gs` content with this folder's `Code.gs`.
- Click the **+** next to "Files", add a script file... actually
  `appsscript.json` isn't edited from the file list by default — open
  **Project Settings** (gear icon) and check "Show appsscript.json manifest
  file in editor", then paste this folder's `appsscript.json` over it.

## 3. Scaffold the sheets

Back in the script editor, pick `setupSheets` from the function dropdown
next to Run, and click **Run**. First run asks you to authorize — this is
your own script acting on your own Sheet/Drive, so approve it.

This creates the four sheets with the right header row, and seeds
`Setting` with `coupleNames` and `tagline` (edit those two cells any time
to change what the header shows — no redeploy needed).

## 4. Deploy as a Web App

**Deploy > New deployment**:

- Type: **Web app**
- Execute as: **Me**
- Who has access: **Anyone**

Click Deploy, authorize again if asked, then copy the **Web app URL**
(ends in `/exec`). That's `VITE_API_URL`.

Every time you change `Code.gs`, you have to **Deploy > Manage deployments
> edit (pencil) > New version** — saving the file alone does not update the
live `/exec` URL.

## 5. Point the frontend at it

- Local dev: `cp .env.example .env.local` in the repo root, paste the URL
  into `VITE_API_URL`.
- CI deploy (GitHub Actions): repo **Settings > Secrets and variables >
  Actions > Variables**, add `VITE_API_URL` with the same value.

## Data model

| Sheet     | Columns |
|-----------|---------|
| `Single`  | timestamp, nickname, age, gender, job, province, relation, instagram, lineId, bio, mainPhoto, lookingFor, singleDuration, relGoal, lookingInRel, hobbies, personality, greenFlags, firstDate, loveLanguage, preferredContact, hobbyPhoto |
| `Shop`    | timestamp, name, category, desc, lineId, instagram, orderLink, image, facebook, phone, website, qrLink |
| `Wish`    | timestamp, author, relation, message, image |
| `Setting` | key, value (free-form; the frontend currently reads `coupleNames` and `tagline`) |

The columns past `mainPhoto` / `image` in `Single` and `Shop` aren't filled
in by the current submit forms — they exist so you (or a future richer
form) can fill them in by hand in the Sheet and have them show up on the
profile modal / shop card without any code change.

## Images

Uploaded photos land in Drive under **Wedding Upload / Single**, **Wedding
Upload / Shop**, **Wedding Upload / Wish** (created automatically on first
upload), shared as "anyone with the link can view", and stored in the
Sheet as `https://lh3.googleusercontent.com/d/<fileId>` — a format that
hotlinks reliably in `<img>` tags (unlike `drive.google.com/uc?...`, which
sometimes shows a scan-warning page instead of the image).

## Why POST bodies are `text/plain`

Apps Script Web Apps add CORS headers to "simple" requests (a GET, or a
POST with `Content-Type: text/plain`) automatically, but there's no way to
implement `doOptions`, so anything that triggers a CORS **preflight** (a
POST with `Content-Type: application/json`, for instance) just fails. The
frontend (`src/api/client.ts`) sends JSON POST bodies as `text/plain` on
purpose — `doPost` here parses `e.postData.contents` as JSON itself. Don't
"fix" the frontend's content type to `application/json`; it'll break CORS.
