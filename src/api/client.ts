import axios from 'axios';
import type {
  NewsListResponse,
  NewsItem,
  EnrichmentResult,
  CollectResult,
  NewsFilters,
} from './types';

const API_BASE = import.meta.env.VITE_API_BASE || '';

const api = axios.create({
  baseURL: `${API_BASE}/api/v1`,
  headers: { 'Content-Type': 'application/json' },
});

export async function fetchNews(filters: NewsFilters = {}): Promise<NewsListResponse> {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, val]) => {
    if (val !== undefined && val !== '' && val !== null) {
      params.set(key, String(val));
    }
  });
  const { data } = await api.get<NewsListResponse>('/news/', { params });
  return data;
}

export async function fetchNewsById(id: number): Promise<NewsItem> {
  const { data } = await api.get<NewsItem>(`/news/${id}`);
  return data;
}

export async function createNews(payload: {
  title: string;
  source_url: string;
  source_domain?: string;
  summary?: string;
}): Promise<NewsItem> {
  const { data } = await api.post<NewsItem>('/news/', payload);
  return data;
}

export async function enrichSingle(newsId: number): Promise<EnrichmentResult> {
  const { data } = await api.post<EnrichmentResult>('/enrichment/single', {
    news_id: newsId,
  });
  return data;
}

export async function enrichBatch(newsIds: number[]): Promise<EnrichmentResult> {
  const { data } = await api.post<EnrichmentResult>('/enrichment/batch', {
    news_ids: newsIds,
  });
  return data;
}

export async function enrichByCriteria(
  criteria: { status?: string; source_domain?: string }
): Promise<EnrichmentResult> {
  const { data } = await api.post<EnrichmentResult>('/enrichment/by-criteria', criteria);
  return data;
}

export async function collectRia(feedUrls?: string[]): Promise<CollectResult> {
  const payload = feedUrls ? { feed_urls: feedUrls } : undefined;
  const { data } = await api.post<CollectResult>('/collector/ria', payload);
  return data;
}

export async function addAndEnrichUrl(url: string): Promise<{
  news: NewsItem;
  enrichment: EnrichmentResult;
}> {
  const domain = new URL(url).hostname.replace('www.', '');
  const news = await createNews({
    title: 'Loading...',
    source_url: url,
    source_domain: domain,
  });
  const enrichment = await enrichSingle(news.id);
  return { news, enrichment };
}

export function getWsUrl(newsId: number): string {
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const host = API_BASE || window.location.host;
  return `${proto}//${host}/ws/enrichment/${newsId}`;
}
