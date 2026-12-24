export type Status = 'draft' | 'published' | 'archived';
export interface Item {
  id: string;
  slug: string;
  title: string;
  status: Status;
  featured: boolean;
  sort_order: number;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  [k: string]: any;
}
export interface GalleryCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  display_order: number;
  created_at: string;
  updated_at: string;
}
export interface GalleryEntry {
  id: string;
  title: string;
  slug: string;
  description: string;
  category_id: string | null;
  event_name: string;
  event_role: string;
  location: string;
  event_date: string | null;
  external_url: string;
  memorable_moments: string;
  meaning: string;
  featured: boolean;
  status: Status;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}
export interface GalleryMedia {
  id: string;
  gallery_entry_id: string;
  media_url: string;
  storage_key: string;
  alt_text: string;
  caption: string;
  display_order: number;
  width: number;
  height: number;
  created_at: string;
}
export interface GalleryPerson {
  id: string;
  gallery_entry_id: string;
  person_name: string;
  professional_role: string;
  organization: string;
  context: string;
  permission_confirmed: boolean;
  created_at: string;
}
export type Entry = GalleryEntry & { media: GalleryMedia[]; category: GalleryCategory | null; year: string | null };
export type Table = 'products' | 'world_items' | 'workshops' | 'links';
