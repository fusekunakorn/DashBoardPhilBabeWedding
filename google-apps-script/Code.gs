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
  return {
    singles: readSheetAsObjects_(SINGLE_SHEET),
    shops: readSheetAsObjects_(SHOP_SHEET),
    wishes: readSheetAsObjects_(WISH_SHEET),
    settings: readSettings_(),
  }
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
