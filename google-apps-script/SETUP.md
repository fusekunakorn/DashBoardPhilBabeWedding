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

## The existing RSVP form (Shop + Singles, read-only)

Shop and Singles entries on the dashboard come from **two merged sources**:
your own existing RSVP Google Form responses (read-only), plus whatever
comes in through the dashboard's own "+ ฝากร้าน" / "+ สมัครรวมตัวคนโสด"
buttons (written to this script's own `Shop`/`Single` sheets, same as
before). Wishes only ever come from the dashboard's own form — the RSVP
form doesn't collect those.

This needs two things the plain setup above doesn't:

1. **Run `fixRsvpImageSharing()` once** from the editor (pick it from the
   function dropdown, Run, authorize Drive access if asked). Photos guests
   upload through a Google Form land in Drive shared only with the form's
   owner, not "anyone with the link" — without this, every photo shows as
   broken on the dashboard. Put it on an **hourly time trigger** too
   (clock icon on the left > Add Trigger > `fixRsvpImageSharing` >
   Time-driven > Hour timer) so new responses' photos get fixed
   automatically, since redeploying doesn't re-run it for you.
2. **Privacy filter**: a single profile only appears on the dashboard if
   the RSVP form's consent question ("ยินยอมให้นำข้อมูลไปแสดงใน QR Code
   ภายในงาน") was answered exactly `ยินยอม`. Anything else — blank, a typo,
   an explicit no — is excluded. This can't be changed from the Sheet; it's
   intentionally opt-in only, in `Code.gs`'s `RSVP_CONSENT_YES` constant.

**This is fragile in one specific way**: the code finds each field by
*column position* (e.g. "the nickname is always column 54"), matching the
live Form's question order as of when this was written. If you add,
remove, or reorder a question in the Form later, the position-based
mapping goes stale *silently* — data lands in the wrong field instead of
erroring. After editing the Form, run `debugRsvpHeaders()` from the editor,
compare its logged column list against `RSVP_COL` / `RSVP_SHOP_FIELDS` /
`RSVP_SINGLE_FIELDS` near the top of `Code.gs`, and update those if
anything shifted.

The RSVP spreadsheet ID is hardcoded in `Code.gs` as
`RSVP_DEFAULT_SPREADSHEET_ID` (override by setting a `RSVP_SPREADSHEET_ID`
Script Property instead, if you ever point this at a different form).

## Data model

| Sheet     | Columns |
|-----------|---------|
| `Single`  | timestamp, nickname, age, gender, job, province, relation, instagram, lineId, bio, mainPhoto, lookingFor, singleDuration, relGoal, lookingInRel, hobbies, personality, greenFlags, firstDate, loveLanguage, preferredContact, hobbyPhoto |
| `Shop`    | timestamp, name, category, desc, lineId, instagram, orderLink, image, facebook, phone, website, qrLink |
| `Wish`    | timestamp, author, relation, message, image |
| `Setting` | key, value (free-form; the frontend currently reads `coupleNames`, `tagline`, `pinnedShops`, `pinnedSingles`) |

## Pinning an entry to the top

Add a row to `Setting`: key `pinnedShops` (or `pinnedSingles`), value a
comma-separated list of exact names/nicknames, in the order you want them
first — e.g. `pinnedShops` = `Happy Fri'Dough, Saranya Clinic`. Matching is
case-insensitive; a name with no match just has no effect. No redeploy
needed — it's read fresh on every page load. (Requires the
`sortByPinnedNames_` change in `Code.gs` from Dec 2026 or later — re-paste
the file if your deployment predates it.)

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
