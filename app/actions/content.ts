"use server"

// Content management placeholder — site_content table not in use.
// This file is kept as a stub so existing imports don't break.

export type SiteContent = {
  id: string
  key: string
  title_fr: string | null
  title_en: string | null
  content_fr: string | null
  content_en: string | null
  image_url: string | null
  created_at: string
  updated_at: string
}

export async function getSiteContent(): Promise<SiteContent[]> {
  return []
}
