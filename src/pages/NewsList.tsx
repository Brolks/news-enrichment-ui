import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useNewsList, useEnrichByCriteria, useEnrichBatch } from '../hooks/useNews';
import StatusBadge from '../components/StatusBadge';
import { useToast } from '../components/Toast';
import type { NewsFilters } from '../api/types';

export default function NewsList() {
  const { toast } = useToast();
  const [filters, setFilters] = useState<NewsFilters>({
    page: 1,
    per_page: 20,
  });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState<Set<number>>(new Set());

  const { data, isLoading, error } = useNewsList({
    ...filters,
    search: search || undefined,
    status: statusFilter || undefined,
  });
  const enrichAll = useEnrichByCriteria();
  const enrichBatch = useEnrichBatch();

  const items = data?.items || [];
  const total = data?.total || 0;
  const totalPages = Math.ceil(total / (filters.per_page || 20));

  const toggleSelect = (id: number) => {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (selected.size === items.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(items.map(i => i.id)));
    }
  };

  const handleEnrichAll = () => {
    enrichAll.mutate({ status: 'pending' }, {
      onSuccess: (d) => toast(`Обогащение запущено: ${d.news_ids.length} шт.`, 'success'),
      onError: (e) => toast(`Ошибка: ${e.message}`, 'error'),
    });
  };

  const handleEnrichSelected = () => {
    if (selected.size === 0) return;
    enrichBatch.mutate([...selected], {
      onSuccess: (d) => {
        toast(`Обогащение запущено: ${d.news_ids.length} шт.`, 'success');
        setSelected(new Set());
      },
      onError: (e) => toast(`Ошибка: ${e.message}`, 'error'),
    });
  };

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h1 style={{ fontSize: 24 }}>Новости <span style={{ color: 'var(--text-dim)', fontSize: 16 }}>({total})</span></h1>
        <div style={{ display: 'flex', gap: 8 }}>
          {selected.size > 0 && (
            <button className="btn-primary" onClick={handleEnrichSelected} disabled={enrichBatch.isPending}>
              Обогатить выбранные ({selected.size})
            </button>
          )}
          <button className="btn-success" onClick={handleEnrichAll} disabled={enrichAll.isPending}>
            {enrichAll.isPending ? <span className="spinner" /> : 'Обогатить все pending'}
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="card" style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
        <input
          type="text"
          placeholder="Поиск по заголовку..."
          value={search}
          onChange={e => { setSearch(e.target.value); setFilters(f => ({ ...f, page: 1 })); }}
          style={{ flex: 1, minWidth: 200 }}
        />
        <select
          value={statusFilter}
          onChange={e => { setStatusFilter(e.target.value); setFilters(f => ({ ...f, page: 1 })); }}
        >
          <option value="">Все статусы</option>
          <option value="pending">Pending</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
          <option value="failed">Failed</option>
        </select>
      </div>

      {/* Table */}
      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 40 }}><span className="spinner" /></div>
      ) : error ? (
        <div className="card" style={{ color: 'var(--danger)' }}>Ошибка загрузки: {(error as Error).message}</div>
      ) : (
        <>
          <div className="card" style={{ padding: 0, overflow: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th style={{ width: 40 }}>
                    <input type="checkbox" checked={selected.size === items.length && items.length > 0} onChange={toggleAll} />
                  </th>
                  <th style={{ width: 50 }}>ID</th>
                  <th>Заголовок</th>
                  <th style={{ width: 120 }}>Источник</th>
                  <th style={{ width: 120 }}>Статус</th>
                  <th style={{ width: 160 }}>Дата</th>
                  <th style={{ width: 100 }}>Действия</th>
                </tr>
              </thead>
              <tbody>
                {items.map(item => (
                  <tr key={item.id}>
                    <td>
                      <input
                        type="checkbox"
                        checked={selected.has(item.id)}
                        onChange={() => toggleSelect(item.id)}
                      />
                    </td>
                    <td>{item.id}</td>
                    <td>
                      <Link to={`/news/${item.id}`} style={{ color: 'var(--text)' }}>
                        {item.title.length > 80 ? item.title.slice(0, 80) + '...' : item.title}
                      </Link>
                    </td>
                    <td style={{ color: 'var(--text-dim)', fontSize: 13 }}>{item.source_domain}</td>
                    <td><StatusBadge status={item.enrichment_status} /></td>
                    <td style={{ color: 'var(--text-dim)', fontSize: 13 }}>
                      {item.created_at ? new Date(item.created_at).toLocaleString('ru-RU') : '-'}
                    </td>
                    <td>
                      <Link to={`/news/${item.id}`}>
                        <button className="btn-outline btn-sm">Открыть</button>
                      </Link>
                    </td>
                  </tr>
                ))}
                {items.length === 0 && (
                  <tr><td colSpan={7} style={{ textAlign: 'center', padding: 30, color: 'var(--text-dim)' }}>Нет новостей</td></tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pagination">
              <button
                className="btn-outline btn-sm"
                disabled={filters.page === 1}
                onClick={() => setFilters(f => ({ ...f, page: (f.page || 1) - 1 }))}
              >
                &laquo; Назад
              </button>
              <span style={{ color: 'var(--text-dim)', fontSize: 14 }}>
                {filters.page} / {totalPages}
              </span>
              <button
                className="btn-outline btn-sm"
                disabled={filters.page === totalPages}
                onClick={() => setFilters(f => ({ ...f, page: (f.page || 1) + 1 }))}
              >
                Вперёд &raquo;
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
