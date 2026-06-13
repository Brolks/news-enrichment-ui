export interface ImageItem {
  url: string;
  alt?: string;
  is_main?: boolean;
}

export interface Enrichment {
  full_text: string | null;
  images: (string | ImageItem)[] | null;
  author: string | null;
  categories: string[] | null;
  tags: string[] | null;
  keywords: string[] | null;
  ai_summary: string | null;
  views_count: number | null;
  comments_count: number | null;
  has_video: boolean | null;
  region: string | null;
  metadata: Record<string, unknown> | null;
}

export interface NewsItem {
  id: number;
  title: string;
  source_url: string;
  source_domain: string;
  published_at: string | null;
  summary: string | null;
  enrichment_status: 'pending' | 'in_progress' | 'completed' | 'failed';
  enrichment_error: string | null;
  enriched_at: string | null;
  created_at: string;
  updated_at: string;
  enrichment: Enrichment | null;
}

export interface NewsListResponse {
  items: NewsItem[];
  total: number;
  page: number;
  per_page: number;
}

export interface EnrichmentResult {
  task_id: string;
  news_ids: number[];
  message: string;
}

export interface CollectResult {
  total_found: number;
  new_added: number;
  already_exists: number;
  message: string;
}

export interface NewsFilters {
  search?: string;
  source_domain?: string;
  status?: string;
  category?: string;
  tag?: string;
  date_from?: string;
  date_to?: string;
  page?: number;
  per_page?: number;
}
