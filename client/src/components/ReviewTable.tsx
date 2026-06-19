import type { IReview } from '../types/review';
import { StatusBadge } from './Badge';
import { RiskBar } from './RiskBar';

interface Props {
  reviews: IReview[];
  onSelect: (r: IReview) => void;
}

export function ReviewTable({ reviews, onSelect }: Props) {
  if (reviews.length === 0) {
    return (
      <div className="text-center py-16 text-gray-400">
        <div className="text-4xl mb-2">📭</div>
        <p className="text-sm">No reviews found</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wide border-b border-gray-100">
            <th className="pb-3 pr-4">Author</th>
            <th className="pb-3 pr-4">Product</th>
            <th className="pb-3 pr-4">Rating</th>
            <th className="pb-3 pr-4">Preview</th>
            <th className="pb-3 pr-4">Risk</th>
            <th className="pb-3 pr-4">Status</th>
            <th className="pb-3 pr-4">Date</th>
            <th className="pb-3"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {reviews.map(r => (
            <tr key={r._id} className="hover:bg-gray-50/80 transition group">
              <td className="py-3 pr-4 font-medium text-gray-800">{r.author}</td>
              <td className="py-3 pr-4 text-gray-500 font-mono text-xs">{r.productId}</td>
              <td className="py-3 pr-4 text-amber-400">
                {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}
              </td>
              <td className="py-3 pr-4 text-gray-600 max-w-[180px] truncate">{r.text}</td>
              <td className="py-3 pr-4"><RiskBar score={r.riskScore} /></td>
              <td className="py-3 pr-4"><StatusBadge status={r.status} /></td>
              <td className="py-3 pr-4 text-gray-400 text-xs whitespace-nowrap">
                {new Date(r.createdAt).toLocaleDateString()}
              </td>
              <td className="py-3">
                <button
                  onClick={() => onSelect(r)}
                  className="opacity-0 group-hover:opacity-100 transition px-3 py-1 rounded-lg border border-gray-200 text-xs font-medium text-gray-600 hover:bg-white"
                >
                  View
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
