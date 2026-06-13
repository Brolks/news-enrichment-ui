import { useState } from 'react';
import { useCollectRia } from '../hooks/useNews';
import { useToast } from '../components/Toast';
import type { CollectResult } from '../api/types';

export default function Collect() {
  const { toast } = useToast();
  const collectRia = useCollectRia();
  const [customUrls, setCustomUrls] = useState('');
  const [result, setResult] = useState<CollectResult | null>(null);

  const handleCollect = () => {
    const urls = customUrls.trim()
      ? customUrls.split('\n').map(u => u.trim()).filter(Boolean)
      : undefined;

    collectRia.mutate(urls, {
      onSuccess: (data) => {
        setResult(data);
        toast(`Собрано ${data.new_added} новых новостей`, 'success');
      },
      onError: (err) => toast(`Ошибка: ${err.message}`, 'error'),
    });
  };

  return (
    <div className="container">
      <h1 style={{ fontSize: 24, marginBottom: 16 }}>Сбор новостей</h1>

      <div className="card" style={{ marginBottom: 16 }}>
        <h2 style={{ fontSize: 18, marginBottom: 12 }}>RIA.ru Коллектор</h2>
        <p style={{ color: 'var(--text-dim)', fontSize: 14, marginBottom: 16 }}>
          Собрать новости с главной страницы ria.ru. Можно указать свои URL фидов (по одному на строку) или оставить пустым для сбора с главной.
        </p>

        <textarea
          value={customUrls}
          onChange={e => setCustomUrls(e.target.value)}
          placeholder={'https://ria.ru/\nhttps://ria.ru/politics/\n(оставьте пустым для главной)'}
          rows={4}
          style={{
            width: '100%',
            background: 'var(--bg-input)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius)',
            color: 'var(--text)',
            padding: '8px 12px',
            fontSize: 14,
            resize: 'vertical',
            marginBottom: 12,
          }}
        />

        <button className="btn-primary" onClick={handleCollect} disabled={collectRia.isPending}>
          {collectRia.isPending ? (
            <><span className="spinner" style={{ marginRight: 8 }} /> Сбор...</>
          ) : 'Собрать новости с RIA.ru'}
        </button>
      </div>

      {result && (
        <div className="card">
          <h3 style={{ fontSize: 16, marginBottom: 12, color: 'var(--success)' }}>Результат сбора</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 32, fontWeight: 700 }}>{result.total_found}</div>
              <div style={{ fontSize: 13, color: 'var(--text-dim)' }}>Найдено всего</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 32, fontWeight: 700, color: 'var(--success)' }}>{result.new_added}</div>
              <div style={{ fontSize: 13, color: 'var(--text-dim)' }}>Новых добавлено</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 32, fontWeight: 700, color: 'var(--text-dim)' }}>{result.already_exists}</div>
              <div style={{ fontSize: 13, color: 'var(--text-dim)' }}>Уже существует</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
