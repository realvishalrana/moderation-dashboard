import type { ReviewStatus } from '../types/review';

const config: Record<ReviewStatus | 'flag', string> = {
  pending:  'bg-amber-100  text-amber-700  ring-amber-300',
  approved: 'bg-emerald-100 text-emerald-700 ring-emerald-300',
  rejected: 'bg-red-100    text-red-700    ring-red-300',
  flag:     'bg-violet-100 text-violet-700 ring-violet-300',
};

export function StatusBadge({ status }: { status: ReviewStatus }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ring-1 ${config[status]}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

export function FlagBadge({ flag }: { flag: string }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ring-1 ${config.flag}`}>
      {flag}
    </span>
  );
}
