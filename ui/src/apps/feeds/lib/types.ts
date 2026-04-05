export interface ApiFeedItem {
  id: string;
  url: string;
  title: string;
  tldr: string;
  thumbnail_url: string | null;
  author: {
    name: string;
  };
  created_at: string;
}

export interface ApiOgMetadata {
  title: string | null;
  description: string | null;
  image: string | null;
}
