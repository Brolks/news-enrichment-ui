import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  fetchNews,
  fetchNewsById,
  enrichSingle,
  enrichBatch,
  enrichByCriteria,
  collectRia,
  addAndEnrichUrl,
} from '../api/client';
import type { NewsFilters } from '../api/types';

export function useNewsList(filters: NewsFilters) {
  return useQuery({
    queryKey: ['news', filters],
    queryFn: () => fetchNews(filters),
    refetchInterval: 5000,
  });
}

export function useNewsDetail(id: number) {
  return useQuery({
    queryKey: ['news', id],
    queryFn: () => fetchNewsById(id),
    refetchInterval: 3000,
  });
}

export function useEnrichSingle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (newsId: number) => enrichSingle(newsId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['news'] }),
  });
}

export function useEnrichBatch() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (ids: number[]) => enrichBatch(ids),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['news'] }),
  });
}

export function useEnrichByCriteria() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (criteria: { status?: string; source_domain?: string }) =>
      enrichByCriteria(criteria),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['news'] }),
  });
}

export function useCollectRia() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (feedUrls?: string[]) => collectRia(feedUrls),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['news'] }),
  });
}

export function useAddAndEnrichUrl() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (url: string) => addAndEnrichUrl(url),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['news'] }),
  });
}
