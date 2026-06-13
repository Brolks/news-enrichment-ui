interface Props {
  status: string;
}

const labels: Record<string, string> = {
  pending: 'Ожидает',
  in_progress: 'В процессе',
  completed: 'Готово',
  failed: 'Ошибка',
};

export default function StatusBadge({ status }: Props) {
  return (
    <span className={`badge badge-${status}`}>
      {labels[status] || status}
    </span>
  );
}
