interface Props {
  page: number;
  total: number;
  limit: number;
  onPage: (p: number) => void;
}

export function Pagination({ page, total, limit, onPage }: Props) {
  const totalPages = Math.ceil(total / limit);
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-between mt-4 text-sm text-gray-600">
      <span>
        Page {page} of {totalPages} &mdash; {total} total
      </span>
      <div className="flex gap-1">
        <button
          disabled={page === 1}
          onClick={() => onPage(page - 1)}
          className="px-3 py-1.5 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50 transition"
        >
          ← Prev
        </button>
        <button
          disabled={page === totalPages}
          onClick={() => onPage(page + 1)}
          className="px-3 py-1.5 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50 transition"
        >
          Next →
        </button>
      </div>
    </div>
  );
}
