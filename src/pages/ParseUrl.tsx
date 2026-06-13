import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAddAndEnrichUrl } from '../hooks/useNews';
import { useToast } from '../components/Toast';

export default function ParseUrl() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const addAndEnrich = useAddAndEnrichUrl();
  const [url, setUrl] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    try {
      new URL(url.trim());
    } catch {
      toast('Некорректный URL', 'error');
      return;
    }

    addAndEnrich.mutate(url.trim(), {
      onSuccess: ({ news }) => {
        toast('Статья добавлена, обогащение запущено!', 'success');
        navigate(`/news/${news.id}`);
      },
      onError: (err) => toast(`Ошибка: ${err.message}`, 'error'),
    });
  };

  return (
    <div className="container">
      <h1 style={{ fontSize: 24, marginBottom: 16 }}>Парсинг по URL</h1>

      <div className="card" style={{ marginBottom: 16 }}>
        <p style={{ color: 'var(--text-dim)', fontSize: 14, marginBottom: 16 }}>
          Вставьте ссылку на любую новостную статью. Система автоматически определит источник,
          извлечёт полный текст, изображения, автора, категории и другие метаданные.
        </p>
        <p style={{ color: 'var(--text-dim)', fontSize: 13, marginBottom: 16 }}>
          Поддерживаются: ria.ru, lenta.ru и любые другие сайты (через универсальный парсер).
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 12 }}>
          <input
            type="text"
            value={url}
            onChange={e => setUrl(e.target.value)}
            placeholder="https://ria.ru/20260611/example-123456.html"
            style={{ flex: 1 }}
          />
          <button className="btn-primary" type="submit" disabled={addAndEnrich.isPending || !url.trim()}>
            {addAndEnrich.isPending ? (
              <><span className="spinner" style={{ marginRight: 8 }} /> Парсим...</>
            ) : 'Добавить и обогатить'}
          </button>
        </form>
      </div>

      <div className="card">
        <h3 style={{ fontSize: 16, marginBottom: 12 }}>Как это работает</h3>
        <ol style={{ paddingLeft: 20, color: 'var(--text-dim)', fontSize: 14, lineHeight: 2 }}>
          <li>Система создаёт запись новости с указанным URL</li>
          <li>Определяет домен и выбирает подходящий парсер (кастомный или универсальный)</li>
          <li>Загружает HTML-страницу по ссылке</li>
          <li>Извлекает: полный текст, изображения, автора, категории, теги, ключевые слова</li>
          <li>Сохраняет обогащённые данные и перенаправляет на карточку новости</li>
        </ol>
      </div>
    </div>
  );
}
