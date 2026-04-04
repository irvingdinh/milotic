export interface ApiUser {
  id: string;
  email: string;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface ApiUrl {
  id: string;
  slug: string;
  url: string;
  user_id: string | null;
  created_at: string;
}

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

export interface PaginationMeta {
  page: number;
  per_page: number;
  total: number;
  total_pages: number;
}
