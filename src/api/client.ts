import axios from 'axios'
import { readFileAsBase64 } from '../lib/file'
import type { BoardCategory, DashboardData } from '../types'

// The deployed Apps Script Web App's /exec URL. Set this in .env.local
// (see .env.example) — it isn't committed because it's per-deployment.
const API_URL = import.meta.env.VITE_API_URL as string | undefined

if (!API_URL && import.meta.env.DEV) {
  console.warn(
    '[api] VITE_API_URL is not set. Copy .env.example to .env.local and paste your Apps Script /exec URL.',
  )
}

const http = axios.create({ baseURL: API_URL })

/**
 * Apps Script Web Apps only add CORS headers to "simple" requests — a GET,
 * or a POST whose Content-Type is text/plain (not application/json).
 * Anything that triggers a CORS preflight (an OPTIONS request) fails,
 * because doOptions isn't something Apps Script lets you implement.
 * So every write goes out as a POST with a text/plain body that happens to
 * contain JSON; the backend's doPost parses e.postData.contents itself.
 */
function postAsText<T>(body: unknown) {
  return http.post<T>('', JSON.stringify(body), {
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    transformRequest: (data) => data,
  })
}

export async function fetchDashboard(): Promise<DashboardData> {
  const { data } = await http.get<DashboardData>('')
  return {
    singles: Array.isArray(data.singles) ? data.singles : [],
    shops: Array.isArray(data.shops) ? data.shops : [],
    wishes: Array.isArray(data.wishes) ? data.wishes : [],
    settings: data.settings ?? {},
  }
}

interface SubmitResult {
  ok: boolean
  message?: string
}

async function submit<T extends Record<string, unknown>>(
  type: BoardCategory,
  payload: T,
  file: File | null | undefined,
): Promise<SubmitResult> {
  const photo = await readFileAsBase64(file)
  const { data } = await postAsText<SubmitResult>({
    type,
    payload: {
      ...payload,
      photoBase64: photo.base64,
      photoName: photo.name,
      photoMime: photo.mime,
    },
  })
  return data
}

export function submitSingleProfile(
  payload: {
    nickname: string
    age: string
    gender: string
    relation: string
    instagram: string
    lineId: string
    bio: string
  },
  file: File | null | undefined,
) {
  return submit('singles', payload, file)
}

export function submitShopItem(
  payload: {
    name: string
    category: string
    desc: string
    lineId: string
    instagram: string
    orderLink: string
  },
  file: File | null | undefined,
) {
  return submit('shops', payload, file)
}

export function submitWishItem(
  payload: {
    author: string
    relation: string
    message: string
  },
  file: File | null | undefined,
) {
  return submit('wishes', payload, file)
}
