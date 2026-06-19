import { useState, useCallback } from "react";
import { useReviews, type ViewMode } from "./hooks/useReviews";
import { StatCard } from "./components/StatCard";
import { ReviewTable } from "./components/ReviewTable";
import { ReviewModal } from "./components/ReviewModal";
import { AddReviewModal } from "./components/AddReviewModal";
import { Pagination } from "./components/Pagination";
import type { IReview } from "./types/review";
import { Toast, type ToastType } from "./components/Toast";

const LIMIT = 10;

export default function App() {
  const [view, setView] = useState<ViewMode>("all");
  const { reviews, total, page, setPage, loading, error, refetch } = useReviews(
    view,
    LIMIT,
  );

  const [selected, setSelected] = useState<IReview | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: ToastType } | null>(
    null,
  );

  const showToast = useCallback((msg: string, type: ToastType) => {
    setToast({ msg, type });
  }, []);

  const pending = reviews.filter((r) => r.status === "pending").length;
  const approved = reviews.filter((r) => r.status === "approved").length;
  const rejected = reviews.filter((r) => r.status === "rejected").length;
  const highRisk = reviews.filter((r) => r.riskScore >= 70).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-violet-50/30 to-slate-100">
      {/* Navbar */}
      <header className="bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-violet-600 flex items-center justify-center text-white font-bold text-sm">
              M
            </div>
            <span className="font-semibold text-gray-800 text-lg">
              Moderation Dashboard
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => void refetch()}
              className="flex items-center gap-2 text-sm text-gray-500 hover:text-violet-600 transition font-medium"
            >
              <span>↻</span> Refresh
            </button>
            <button
              onClick={() => setAddOpen(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold transition shadow-sm"
            >
              <span className="text-base leading-none">+</span> Add Review
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard
            label="Total Reviews"
            value={total}
            icon="📋"
            color="bg-blue-50 text-blue-500"
          />
          <StatCard
            label="Pending"
            value={pending}
            icon="⏳"
            color="bg-amber-50 text-amber-500"
          />
          <StatCard
            label="Approved"
            value={approved}
            icon="✅"
            color="bg-emerald-50 text-emerald-500"
          />
          <StatCard
            label="Rejected"
            value={rejected}
            icon="❌"
            color="bg-rose-50 text-rose-500"
          />
          <StatCard
            label="High Risk"
            value={highRisk}
            icon="🚨"
            color="bg-red-50 text-red-500"
          />
        </div>

        {/* Table Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {/* Tabs */}
          <div className="flex items-center gap-1 px-6 pt-5 pb-0 border-b border-gray-100">
            {(["all", "flagged"] as ViewMode[]).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`px-4 py-2 text-sm font-medium rounded-t-lg -mb-px border-b-2 transition ${
                  view === v
                    ? "border-violet-500 text-violet-600"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                {v === "all" ? "All Reviews" : "🚩 Flagged"}
              </button>
            ))}
            <span className="ml-auto text-xs text-gray-400 pb-2">
              {total} results
            </span>
          </div>

          <div className="px-6 py-5">
            {error && (
              <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                ⚠ {error}
              </div>
            )}

            {loading ? (
              <div className="flex items-center justify-center py-16 gap-3 text-gray-400">
                <svg
                  className="animate-spin h-5 w-5 text-violet-500"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v8H4z"
                  />
                </svg>
                Loading reviews...
              </div>
            ) : (
              <ReviewTable reviews={reviews} onSelect={setSelected} />
            )}

            <Pagination
              page={page}
              total={total}
              limit={LIMIT}
              onPage={setPage}
            />
          </div>
        </div>
      </main>

      {selected && (
        <ReviewModal
          review={selected}
          onClose={() => setSelected(null)}
          onAction={showToast}
          onRefetch={() => void refetch()}
        />
      )}

      {addOpen && (
        <AddReviewModal
          onClose={() => setAddOpen(false)}
          onAction={showToast}
          onRefetch={() => void refetch()}
        />
      )}

      {toast && (
        <Toast
          message={toast.msg}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
