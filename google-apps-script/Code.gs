/**
 * Wedding Community Board — Apps Script backend.
 *
 * Bind this script to the Google Sheet it should read/write (Extensions >
 * Apps Script from inside the Sheet), paste this file in as Code.gs, run
 * setupSheets() once from the editor to scaffold the four sheets, then
 * Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
 * See SETUP.md in this folder for the full walkthrough.
 *
 * Endpoints (all on the single /exec URL):
 *   GET  -> dashboard data: { singles, shops, wishes, settings }
 *   POST -> { type: 'singles' | 'shops' | 'wishes', payload: {...} }
 *           body sent as text/plain-encoded JSON (see frontend src/api/client.ts
 *           for why: it's what keeps the request CORS-simple).
 *
 * Shops and Singles shown on the dashboard come from TWO sources, merged:
 *   1. The couple's existing RSVP Google Form responses (read-only — see
 *      the RSVP_* section below)
 *   2. This script's own Shop/Single sheets, written by the dashboard's
 *      own "+ ฝากร้าน" / "+ สมัครรวมตัวคนโสด" buttons
 * Wishes only ever come from (2) — the RSVP form doesn't collect those.
 */

const SINGLE_SHEET = 'Single'
const SHOP_SHEET = 'Shop'
const WISH_SHEET = 'Wish'
const SETTING_SHEET = 'Setting'

const SINGLE_HEADERS = [
  'timestamp', 'nickname', 'age', 'gender', 'job', 'province', 'relation',
  'instagram', 'lineId', 'bio', 'mainPhoto',
  // Columns the current submit form doesn't fill in yet; fill in by hand in
  // the Sheet, or extend the form later, to show them on the profile modal.
  'lookingFor', 'singleDuration', 'relGoal', 'lookingInRel', 'hobbies',
  'personality', 'greenFlags', 'firstDate', 'loveLanguage', 'preferredContact',
  'hobbyPhoto',
]

const SHOP_HEADERS = [
  'timestamp', 'name', 'category', 'desc', 'lineId', 'instagram', 'orderLink', 'image',
  // Not collected by the form yet; fill in by hand if a shop wants these shown.
  'facebook', 'phone', 'website', 'qrLink',
]

const WISH_HEADERS = ['timestamp', 'author', 'relation', 'message', 'image']

const UPLOAD_ROOT_FOLDER = 'Wedding Upload'

// ---------------------------------------------------------------------
// RSVP Google Form responses (read-only)
//
// This is a SEPARATE spreadsheet from the one this script is bound to —
// the couple's existing RSVP form, which also collects "ฝากร้าน" (up to 3
// shops per respondent) and "รวมตัวคนโสด" sign-ups inside the same wide
// response row. Position-based column parsing is fragile: if a question
// is added, removed, or reordered in the live Form, RSVP_COL below goes
// stale silently (wrong data in the wrong field, not an error). After any
// edit to the Form, run debugRsvpHeaders() and re-check this mapping.
// ---------------------------------------------------------------------

const RSVP_SHEET_NAME = 'การตอบแบบฟอร์ม 1'
const RSVP_DEFAULT_SPREADSHEET_ID = '1Gh20HNdsmEgHQ-OL_mK0ud-KmjVWEU79TK7d5fo4ijQ'

// 0-based column indices, read from the sheet as of Dec 2026.
const RSVP_COL = {
  SHOP_INTEREST: 13,
  SHOP_BLOCK_STARTS: [14, 27, 40], // 3 shop blocks, 12 columns each
  SINGLE_INTEREST: 52,
  SINGLE_START: 53,
}

// Field order within each 12-column shop block.
const RSVP_SHOP_FIELDS = [
  'name', 'category', 'categoryDetail', 'desc', 'facebook', 'instagram',
  'lineId', 'website', 'phone', 'orderLink', 'qrLink', 'photoRaw',
]

// Field order within the 23-column singles block (8.1–8.23).
const RSVP_SINGLE_FIELDS = [
  'nickname', 'gender', 'lookingFor', 'photosRaw', 'relation', 'age', 'job',
  'province', 'hobbies', 'hobbyPhotoRaw', 'singleDuration', 'relGoal',
  'facebook', 'instagram', 'lineId', 'bio', 'lookingInRel', 'personality',
  'greenFlags', 'firstDate', 'loveLanguage', 'preferredContact', 'consent',
]

// Only this exact value means "yes, show my profile publicly". Anything
// else (blank, "ไม่ยินยอม", a typo) is treated as "no" — opt-in, not opt-out.
const RSVP_CONSENT_YES = 'ยินยอม'

function getRsvpSheet_() {
  const id = PropertiesService.getScriptProperties().getProperty('RSVP_SPREADSHEET_ID') || RSVP_DEFAULT_SPREADSHEET_ID
  const ss = SpreadsheetApp.openById(id)
  return ss.getSheetByName(RSVP_SHEET_NAME) || ss.getSheets()[0]
}

function readRsvpRows_() {
  const sheet = getRsvpSheet_()
  if (sheet.getLastRow() < 2) return []
  return sheet.getDataRange().getValues().slice(1)
}

function readRsvpBlock_(row, start, fields) {
  const data = {}
  fields.forEach(function (field, i) {
    data[field] = row[start + i]
  })
  return data
}

function getRsvpShops_() {
  const shops = []
  readRsvpRows_().forEach(function (row) {
    RSVP_COL.SHOP_BLOCK_STARTS.forEach(function (start) {
      const block = readRsvpBlock_(row, start, RSVP_SHOP_FIELDS)
      const name = String(block.name || '').trim()
      if (!name) return // blank block = this respondent didn't fill in a shop here

      shops.push({
        name: name,
        // The dropdown category is sometimes a generic "อื่น ๆ — ระบุรายละเอียด";
        // prefer the free-text detail field when the respondent filled it in.
        category: String(block.categoryDetail || block.category || '').trim(),
        desc: String(block.desc || '').trim(),
        facebook: block.facebook || '',
        instagram: block.instagram || '',
        lineId: block.lineId || '',
        website: block.website || '',
        phone: block.phone || '',
        orderLink: block.orderLink || '',
        qrLink: block.qrLink || '',
        image: driveLinksToImageUrls_(block.photoRaw)[0] || '',
      })
    })
  })
  return shops
}

function getRsvpSingles_() {
  const singles = []
  readRsvpRows_().forEach(function (row) {
    const data = readRsvpBlock_(row, RSVP_COL.SINGLE_START, RSVP_SINGLE_FIELDS)
    const nickname = String(data.nickname || '').trim()
    if (!nickname) return
    if (String(data.consent || '').trim() !== RSVP_CONSENT_YES) return // privacy opt-in, see above

    const photos = driveLinksToImageUrls_(data.photosRaw)
    singles.push({
      nickname: nickname,
      age: data.age || '',
      gender: data.gender || '',
      job: data.job || '',
      province: data.province || '',
      relation: data.relation || '',
      facebook: data.facebook || '',
      instagram: data.instagram || '',
      lineId: data.lineId || '',
      bio: data.bio || '',
      mainPhoto: photos[0] || '',
      photos: photos,
      lookingFor: data.lookingFor || '',
      singleDuration: data.singleDuration || '',
      relGoal: data.relGoal || '',
      lookingInRel: data.lookingInRel || '',
      hobbies: data.hobbies || '',
      personality: data.personality || '',
      greenFlags: data.greenFlags || '',
      firstDate: data.firstDate || '',
      loveLanguage: data.loveLanguage || '',
      preferredContact: data.preferredContact || '',
      hobbyPhoto: driveLinksToImageUrls_(data.hobbyPhotoRaw)[0] || '',
    })
  })
  return singles
}

/** "id1, id2, ..." (comma-separated Drive "open?id=" / "file/d/.../view" links) -> hotlink URLs. */
function driveLinksToImageUrls_(raw) {
  if (!raw) return []
  return String(raw)
    .split(',')
    .map(function (s) { return s.trim() })
    .filter(Boolean)
    .map(extractDriveFileId_)
    .filter(Boolean)
    .map(function (id) { return 'https://lh3.googleusercontent.com/d/' + id })
}

function extractDriveFileId_(link) {
  const match = /[-\w]{20,}/.exec(link)
  return match ? match[0] : ''
}

/**
 * Run this once from the editor (and again after a batch of new RSVP
 * responses, or put it on an hourly time trigger — Triggers (clock icon) >
 * Add Trigger > fixRsvpImageSharing > Time-driven > Hour timer).
 *
 * Files guests upload through a Google Form land in Drive shared only
 * with the form's owner — not "anyone with the link" — so an <img> tag
 * pointing at them 404s for every other visitor. This finds every photo
 * referenced by an opted-in profile or a filled-in shop block and shares
 * just those files as view-only, link-accessible.
 */
function fixRsvpImageSharing() {
  const ids = {}
  function collect(raw) {
    if (!raw) return
    String(raw)
      .split(',')
      .map(function (s) { return s.trim() })
      .filter(Boolean)
      .forEach(function (link) {
        const id = extractDriveFileId_(link)
        if (id) ids[id] = true
      })
  }

  readRsvpRows_().forEach(function (row) {
    RSVP_COL.SHOP_BLOCK_STARTS.forEach(function (start) {
      const block = readRsvpBlock_(row, start, RSVP_SHOP_FIELDS)
      if (String(block.name || '').trim()) collect(block.photoRaw)
    })
    const single = readRsvpBlock_(row, RSVP_COL.SINGLE_START, RSVP_SINGLE_FIELDS)
    if (String(single.nickname || '').trim() && String(single.consent || '').trim() === RSVP_CONSENT_YES) {
      collect(single.photosRaw)
      collect(single.hobbyPhotoRaw)
    }
  })

  let fixed = 0
  let failed = 0
  Object.keys(ids).forEach(function (id) {
    try {
      DriveApp.getFileById(id).setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW)
      fixed++
    } catch (e) {
      failed++
      Logger.log('Could not fix sharing for %s: %s', id, e.message)
    }
  })
  Logger.log('fixRsvpImageSharing: %s file(s) found, %s shared OK, %s failed.', Object.keys(ids).length, fixed, failed)
}

/**
 * Debug helper: logs every RSVP sheet column with its 0-based index.
 * Run after editing the live Form, and diff against RSVP_COL /
 * RSVP_SHOP_FIELDS / RSVP_SINGLE_FIELDS above if anything looks shifted.
 */
function debugRsvpHeaders() {
  const sheet = getRsvpSheet_()
  const headers = sheet.getDataRange().getValues()[0]
  headers.forEach(function (h, i) {
    Logger.log('%s: %s', i, h)
  })
}

function doGet() {
  return jsonResponse_(getDashboardData_())
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents)
    const type = body.type
    const payload = body.payload || {}

    if (type === 'singles') {
      addSingle_(payload)
    } else if (type === 'shops') {
      addShop_(payload)
    } else if (type === 'wishes') {
      addWish_(payload)
    } else {
      throw new Error('ไม่รู้จักประเภทข้อมูล: ' + type)
    }

    return jsonResponse_({ ok: true })
  } catch (err) {
    return jsonResponse_({ ok: false, message: err.message })
  }
}

function getDashboardData_() {
  // The RSVP spreadsheet is someone else's document (well, yours, but a
  // separate file) — don't let it being briefly unreachable take down the
  // rest of the dashboard.
  let rsvpShops = []
  let rsvpSingles = []
  try {
    rsvpShops = getRsvpShops_()
    rsvpSingles = getRsvpSingles_()
  } catch (e) {
    Logger.log('Could not read RSVP sheet: %s', e.message)
  }

  const settings = readSettings_()
  const shops = rsvpShops.concat(readSheetAsObjects_(SHOP_SHEET))
  const singles = rsvpSingles.concat(readSheetAsObjects_(SINGLE_SHEET))

  return {
    singles: sortByPinnedNames_(singles, settings.pinnedSingles, 'nickname'),
    shops: sortByPinnedNames_(shops, settings.pinnedShops, 'name'),
    wishes: readSheetAsObjects_(WISH_SHEET),
    settings: settings,
  }
}

/**
 * Moves items whose `nameField` matches an entry in `pinnedCsv` to the
 * front, in the order they're listed there — everyone else keeps their
 * existing relative order after. `pinnedCsv` is a comma-separated string
 * (from the Setting sheet's `pinnedShops` / `pinnedSingles` row), matched
 * case-insensitively; no match for a pinned name just means nothing moves.
 */
function sortByPinnedNames_(items, pinnedCsv, nameField) {
  if (!pinnedCsv) return items
  const pinned = String(pinnedCsv)
    .split(',')
    .map(function (s) { return s.trim().toLowerCase() })
    .filter(Boolean)
  if (!pinned.length) return items

  return items
    .map(function (item, i) { return { item: item, i: i } })
    .sort(function (a, b) {
      const rankA = pinned.indexOf(String(a.item[nameField] || '').trim().toLowerCase())
      const rankB = pinned.indexOf(String(b.item[nameField] || '').trim().toLowerCase())
      const scoreA = rankA === -1 ? pinned.length : rankA
      const scoreB = rankB === -1 ? pinned.length : rankB
      return scoreA !== scoreB ? scoreA - scoreB : a.i - b.i // stable for everything unpinned
    })
    .map(function (x) { return x.item })
}

function addSingle_(payload) {
  if (!payload.nickname) throw new Error('กรุณากรอกชื่อเล่น')
  const mainPhoto = uploadImage_(payload, SINGLE_SHEET)
  appendRow_(SINGLE_SHEET, SINGLE_HEADERS, Object.assign({}, payload, {
    timestamp: new Date().toISOString(),
    mainPhoto: mainPhoto,
  }))
}

function addShop_(payload) {
  if (!payload.name) throw new Error('กรุณากรอกชื่อร้านหรือธุรกิจ')
  const image = uploadImage_(payload, SHOP_SHEET)
  appendRow_(SHOP_SHEET, SHOP_HEADERS, Object.assign({}, payload, {
    timestamp: new Date().toISOString(),
    image: image,
  }))
}

function addWish_(payload) {
  if (!payload.author || !payload.message) throw new Error('กรุณากรอกชื่อคนอวยพรและข้อความอวยพร')
  const image = uploadImage_(payload, WISH_SHEET)
  appendRow_(WISH_SHEET, WISH_HEADERS, Object.assign({}, payload, {
    timestamp: new Date().toISOString(),
    image: image,
  }))
}

/** Decodes the frontend's base64 data URL and saves it under Wedding Upload/<subfolder>. */
function uploadImage_(payload, subfolderName) {
  if (!payload.photoBase64) return ''

  const matches = /^data:(.+);base64,(.*)$/.exec(payload.photoBase64)
  if (!matches) throw new Error('รูปแบบไฟล์รูปภาพไม่ถูกต้อง')
  const mime = matches[1]
  const bytes = Utilities.base64Decode(matches[2])
  const blob = Utilities.newBlob(bytes, mime, payload.photoName || 'upload')

  const folder = getUploadFolder_(subfolderName)
  const file = folder.createFile(blob)
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW)

  // Reliable hotlink format for <img src>; drive.google.com/uc?... sometimes
  // shows a "can't scan for viruses" interstitial instead of the image.
  return 'https://lh3.googleusercontent.com/d/' + file.getId()
}

function getUploadFolder_(subfolderName) {
  const props = PropertiesService.getScriptProperties()
  const cacheKey = 'FOLDER_' + subfolderName
  const cachedId = props.getProperty(cacheKey)
  if (cachedId) {
    try {
      return DriveApp.getFolderById(cachedId)
    } catch (e) {
      // Folder was deleted/moved out of reach; fall through and recreate it.
    }
  }
  const root = getOrCreateFolder_(UPLOAD_ROOT_FOLDER, DriveApp.getRootFolder())
  const sub = getOrCreateFolder_(subfolderName, root)
  props.setProperty(cacheKey, sub.getId())
  return sub
}

function getOrCreateFolder_(name, parent) {
  const existing = parent.getFoldersByName(name)
  if (existing.hasNext()) return existing.next()
  return parent.createFolder(name)
}

function readSheetAsObjects_(sheetName) {
  const sheet = getSpreadsheet_().getSheetByName(sheetName)
  if (!sheet || sheet.getLastRow() < 2) return []

  const values = sheet.getDataRange().getValues()
  const headers = values[0].map(function (h) { return String(h).trim() })

  return values
    .slice(1)
    .filter(function (row) {
      return row.some(function (cell) { return cell !== '' && cell !== null })
    })
    .map(function (row) {
      const obj = {}
      headers.forEach(function (header, i) {
        if (!header) return
        const cell = row[i]
        obj[header] = cell instanceof Date ? cell.toISOString() : cell
      })
      return obj
    })
}

function readSettings_() {
  const sheet = getSpreadsheet_().getSheetByName(SETTING_SHEET)
  if (!sheet || sheet.getLastRow() < 2) return {}

  const settings = {}
  sheet
    .getDataRange()
    .getValues()
    .slice(1)
    .forEach(function (row) {
      const key = String(row[0] || '').trim()
      if (key) settings[key] = row[1]
    })
  return settings
}

function appendRow_(sheetName, headers, dataObj) {
  const sheet = getSpreadsheet_().getSheetByName(sheetName)
  if (!sheet) throw new Error('ไม่พบชีต: ' + sheetName + ' — รัน setupSheets() ก่อน')
  const row = headers.map(function (header) {
    return dataObj[header] !== undefined ? dataObj[header] : ''
  })
  sheet.appendRow(row)
}

function getSpreadsheet_() {
  const id = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID')
  if (id) return SpreadsheetApp.openById(id)

  const active = SpreadsheetApp.getActiveSpreadsheet()
  if (active) return active

  throw new Error(
    'ไม่พบ Spreadsheet: bind สคริปต์นี้กับ Google Sheet (Extensions > Apps Script) ' +
      'หรือกำหนด Script Property ชื่อ SPREADSHEET_ID',
  )
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON)
}

/**
 * Run this once from the Apps Script editor (select it in the function
 * dropdown, click Run) to create the four sheets with the right headers.
 * Safe to re-run — it only adds what's missing.
 */
function setupSheets() {
  const ss = getSpreadsheet_()
  ensureSheet_(ss, SINGLE_SHEET, SINGLE_HEADERS)
  ensureSheet_(ss, SHOP_SHEET, SHOP_HEADERS)
  ensureSheet_(ss, WISH_SHEET, WISH_HEADERS)
  const settingSheet = ensureSheet_(ss, SETTING_SHEET, ['key', 'value'])

  if (settingSheet.getLastRow() < 2) {
    settingSheet.appendRow(['coupleNames', 'Nonthapon & Kunakorn'])
    settingSheet.appendRow(['tagline', 'รวมคนโสด • ฝากร้าน • คำอวยพรบ่าวสาว'])
  }
}

function ensureSheet_(ss, name, headers) {
  let sheet = ss.getSheetByName(name)
  if (!sheet) sheet = ss.insertSheet(name)
  if (sheet.getLastRow() === 0) sheet.appendRow(headers)
  return sheet
}
