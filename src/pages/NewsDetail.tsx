import { useParams, Link } from 'react-router-dom';
import { useNewsDetail, useEnrichSingle } from '../hooks/useNews';
import StatusBadge from '../components/StatusBadge';
import { useToast } from '../components/Toast';

export default function NewsDetail() {
  const { id } = useParams<{ id: string }>();
  const newsId = Number(id);
  const { data: news, isLoading, error } = useNewsDetail(newsId);
  const enrichMutation = useEnrichSingle();
  const { toast } = useToast();

  if (isLoading) return <div className="container" style={{ textAlign: 'center', padding: 60 }}><span className="spinner" /></div>;
  if (error || !news) return <div className="container card" style={{ color: 'var(--danger)' }}>Ошибка: {(error as Error)?.message || 'Не найдено'}</div>;

  const e = news.enrichment;

  const handleEnrich = () => {
    enrichMutation.mutate(newsId, {
      onSuccess: () => toast('Обогащение запущено', 'success'),
      onError: (err) => toast(`Ошибка: ${err.message}`, 'error'),
    });
  };

  return (
    <div className="container">
      <Link to="/" style={{ fontSize: 14, color: 'var(--text-dim)', display: 'block', marginBottom: 16 }}>
        &larr; К списку
      </Link>

      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
          <div>
            <h1 style={{ fontSize: 22, marginBottom: 8 }}>{news.title}</h1>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', color: 'var(--text-dim)', fontSize: 13 }}>
              <span>{news.source_domain}</span>
              <span>|</span>
              <span>{news.created_at ? new Date(news.created_at).toLocaleString('ru-RU') : '-'}</span>
              <span>|</span>
              <StatusBadge status={news.enrichment_status} />
            </div>
          </div>
          {news.enrichment_status !== 'in_progress' && (
            <button className="btn-primary" onClick={handleEnrich} disabled={enrichMutation.isPending}>
              {enrichMutation.isPending ? <span className="spinner" /> : news.enrichment_status === 'completed' ? 'Переобогатить' : 'Обогатить'}
            </button>
          )}
        </div>

        <div style={{ fontSize: 13, color: 'var(--text-dim)' }}>
          <a href={news.source_url} target="_blank" rel="noopener noreferrer">{news.source_url}</a>
        </div>

        {news.enrichment_error && (
          <div style={{ marginTop: 12, padding: 12, background: 'rgba(239,68,68,0.1)', borderRadius: 'var(--radius)', color: 'var(--danger)', fontSize: 13 }}>
            {news.enrichment_error}
          </div>
        )}
      </div>

      {e && (
        <>
          {/* Author & Meta */}
          {(e.author || e.views_count !== null || e.has_video) && (
            <div className="card" style={{ marginBottom: 16, display: 'flex', gap: 20, flexWrap: 'wrap' }}>
              {e.author && <div><span style={{ color: 'var(--text-dim)', fontSize: 12 }}>АВТОР</span><br />{e.author}</div>}
              {e.views_count !== null && <div><span style={{ color: 'var(--text-dim)', fontSize: 12 }}>ПРОСМОТРЫ</span><br />{e.views_count?.toLocaleString()}</div>}
              {e.comments_count !== null && <div><span style={{ color: 'var(--text-dim)', fontSize: 12 }}>КОММЕНТАРИИ</span><br />{e.comments_count}</div>}
              {e.has_video && <div><span style={{ color: 'var(--text-dim)', fontSize: 12 }}>ВИДЕО</span><br />Да</div>}
              {e.region && <div><span style={{ color: 'var(--text-dim)', fontSize: 12 }}>РЕГИОН</span><br />{e.region}</div>}
            </div>
          )}

          {/* Categories & Tags */}
          {((e.categories && e.categories.length > 0) || (e.tags && e.tags.length > 0) || (e.keywords && e.keywords.length > 0)) && (
            <div className="card" style={{ marginBottom: 16 }}>
              {e.categories && e.categories.length > 0 && (
                <div style={{ marginBottom: 8 }}>
                  <span style={{ color: 'var(--text-dim)', fontSize: 12 }}>КАТЕГОРИИ</span>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
                    {e.categories.map((c, i) => (
                      <span key={i} style={{ background: 'var(--bg-input)', padding: '2px 10px', borderRadius: 12, fontSize: 13 }}>{c}</span>
                    ))}
                  </div>
                </div>
              )}
              {e.tags && e.tags.length > 0 && (
                <div style={{ marginBottom: 8 }}>
                  <span style={{ color: 'var(--text-dim)', fontSize: 12 }}>ТЕГИ</span>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
                    {e.tags.map((t, i) => (
                      <span key={i} style={{ background: 'rgba(59,130,246,0.15)', color: 'var(--accent)', padding: '2px 10px', borderRadius: 12, fontSize: 13 }}>{t}</span>
                    ))}
                  </div>
                </div>
              )}
              {e.keywords && e.keywords.length > 0 && (
                <div>
                  <span style={{ color: 'var(--text-dim)', fontSize: 12 }}>КЛЮЧЕВЫЕ СЛОВА</span>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
                    {e.keywords.map((k, i) => (
                      <span key={i} style={{ background: 'rgba(34,197,94,0.15)', color: 'var(--success)', padding: '2px 10px', borderRadius: 12, fontSize: 13 }}>{k}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Images */}
          {e.images && e.images.length > 0 && (() => {
            const parsed = e.images.map(img => {
              if (typeof img === 'string') return { url: img, alt: '' };
              return { url: img.url, alt: img.alt || '' };
            });
            return (
              <div className="card" style={{ marginBottom: 16 }}>
                <span style={{ color: 'var(--text-dim)', fontSize: 12 }}>ИЗОБРАЖЕНИЯ ({parsed.length})</span>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 12, marginTop: 8 }}>
                  {parsed.map((img, i) => (
                    <a key={i} href={img.url} target="_blank" rel="noopener noreferrer">
                      <img
                        src={img.url}
                        alt={img.alt || `Image ${i + 1}`}
                        style={{ width: '100%', height: 180, objectFit: 'cover', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}
                        onError={(ev) => { (ev.target as HTMLImageElement).style.display = 'none'; }}
                      />
                    </a>
                  ))}
                </div>
              </div>
            );
          })()}

          {/* Full Text */}
          {e.full_text && (
            <div className="card" style={{ marginBottom: 16 }}>
              <span style={{ color: 'var(--text-dim)', fontSize: 12 }}>ПОЛНЫЙ ТЕКСТ</span>
              <div style={{ marginTop: 8, whiteSpace: 'pre-wrap', lineHeight: 1.7 }}>
                {e.full_text}
              </div>
            </div>
          )}

          {/* Summary */}
          {e.ai_summary && (
            <div className="card" style={{ marginBottom: 16 }}>
              <span style={{ color: 'var(--text-dim)', fontSize: 12 }}>SUMMARY</span>
              <div style={{ marginTop: 8 }}>{e.ai_summary}</div>
            </div>
          )}
        </>
      )}

      {!e && news.enrichment_status === 'pending' && (
        <div className="card" style={{ textAlign: 'center', padding: 40, color: 'var(--text-dim)' }}>
          Новость ещё не обогащена. Нажмите "Обогатить" для запуска.
        </div>
      )}

      {!e && news.enrichment_status === 'in_progress' && (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <span className="spinner" style={{ marginBottom: 12 }} />
          <div style={{ color: 'var(--text-dim)' }}>Обогащение в процессе...</div>
        </div>
      )}
    </div>
  );
}
