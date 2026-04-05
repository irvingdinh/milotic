export interface ApiPaste {
  id: string;
  title: string;
  body: string | null;
  is_encrypted: boolean;
  encryption_metadata: string | null;
  expires_at: string | null;
  burn_after_reading: boolean;
  is_burned: boolean;
  created_at: string;
  short_url: { slug: string } | null;
}

export interface ApiPasteListItem {
  id: string;
  title: string;
  is_encrypted: boolean;
  burn_after_reading: boolean;
  expires_at: string | null;
  created_at: string;
}
