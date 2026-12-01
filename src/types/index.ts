// Shared shapes for the three guest-submitted boards. These mirror the
// Google Sheets column headers documented in
// /google-apps-script/SETUP.md — keep the two in sync.

export interface SingleProfile {
  nickname: string
  age?: string
  gender?: string
  job?: string
  province?: string
  relation?: string
  facebook?: string
  instagram?: string
  lineId?: string
  bio?: string
  mainPhoto?: string
  /** Full photo set when the source profile allows more than one (e.g. the
   * RSVP form's "up to 5 photos" question) — mainPhoto is photos[0]. */
  photos?: string[]
  // Extra fields shown on the full-profile modal. The submit form doesn't
  // collect these yet; they're here so the Sheet (and a future richer form)
  // can carry them without a type change.
  lookingFor?: string
  singleDuration?: string
  relGoal?: string
  lookingInRel?: string
  hobbies?: string
  personality?: string
  greenFlags?: string
  firstDate?: string
  loveLanguage?: string
  preferredContact?: string
  hobbyPhoto?: string
  timestamp?: string
}

export interface ShopItem {
  name: string
  category?: string
  desc?: string
  facebook?: string
  instagram?: string
  lineId?: string
  phone?: string
  orderLink?: string
  website?: string
  qrLink?: string
  image?: string
  timestamp?: string
}

export interface WishItem {
  author: string
  relation?: string
  message: string
  image?: string
  timestamp?: string
}

export interface DashboardSettings {
  coupleNames?: string
  tagline?: string
  [key: string]: string | undefined
}

export interface DashboardData {
  singles: SingleProfile[]
  shops: ShopItem[]
  wishes: WishItem[]
  settings: DashboardSettings
}

export type BoardCategory = 'singles' | 'shops' | 'wishes'
