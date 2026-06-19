import { useState, useEffect } from 'react';
import { useForm, useController } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import type { IReview } from '../types/review';
import { StatusBadge, FlagBadge } from './Badge';
import { RiskBar } from './RiskBar';
import { api } from '../api/reviewApi';

const editSchema = z.object({
  rating: z.number().min(1).max(5),
  text: z.string().trim().min(1, 'Review text is required').max(2000),
});

type EditValues = z.infer<typeof editSchema>;

interface Props {
  review: IReview;
  onClose: () => void;
  onAction: (msg: string, type: 'success' | 'error') => void;
  onRefetch: () => void;
}

export function ReviewModal({ review, onClose, onAction, onRefetch }: Props) {
  const [rejectReason, setRejectReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EditValues>({
    resolver: zodResolver(editSchema),
    defaultValues: { rating: review.rating, text: review.text },
  });

  const { field: ratingField } = useController({ name: 'rating', control });
  const textValue = watch('text', review.text);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const stars = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);

  async function onSubmitEdit(values: EditValues) {
    try {
      await api.updateReview(review._id, values);
      onAction('Review updated successfully', 'success');
      onRefetch();
      onClose();
    } catch (e) {
      onAction(e instanceof Error ? e.message : 'Update failed', 'error');
    }
  }

  function handleDiscard() {
    reset({ rating: review.rating, text: review.text });
    setEditing(false);
  }

  async function handleApprove() {
    setBusy(true);
    try {
      await api.approveReview(review._id);
      onAction('Review approved successfully', 'success');
      onRefetch();
      onClose();
    } catch (e) {
      onAction(e instanceof Error ? e.message : 'Action failed', 'error');
    } finally {
      setBusy(false);
    }
  }

  async function handleReject() {
    if (!rejectReason.trim()) {
      onAction('Rejection reason is required', 'error');
      return;
    }
    setBusy(true);
    try {
      await api.rejectReview(review._id, rejectReason.trim());
      onAction('Review rejected', 'success');
      onRefetch();
      onClose();
    } catch (e) {
      onAction(e instanceof Error ? e.message : 'Action failed', 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-800 text-lg">
            {editing ? 'Edit Review' : 'Review Detail'}
          </h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() => { setEditing(e => !e); if (editing) handleDiscard(); }}
              className={`text-sm px-3 py-1 rounded-lg border transition font-medium ${
                editing
                  ? 'border-gray-200 text-gray-500 hover:bg-gray-100'
                  : 'border-violet-200 text-violet-600 hover:bg-violet-50'
              }`}
            >
              {editing ? 'Cancel' : '✎ Edit'}
            </button>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">&times;</button>
          </div>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-4 max-h-[70vh] overflow-y-auto">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-semibold text-gray-800">{review.author}</p>
              <p className="text-xs text-gray-400">Product: {review.productId}</p>
              <p className="text-xs text-gray-400">{new Date(review.createdAt).toLocaleString()}</p>
            </div>
            <StatusBadge status={review.status} />
          </div>

          {editing ? (
            <form id="edit-form" onSubmit={handleSubmit(onSubmitEdit)} noValidate className="space-y-3">
              {/* Star picker */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Rating</label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => ratingField.onChange(star)}
                      className={`text-2xl transition-transform hover:scale-110 ${
                        star <= ratingField.value ? 'text-amber-400' : 'text-gray-200'
                      }`}
                    >
                      ★
                    </button>
                  ))}
                  <span className="ml-2 text-sm text-gray-500 self-center">{ratingField.value} / 5</span>
                </div>
              </div>

              {/* Text */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Review Text</label>
                <textarea
                  {...register('text')}
                  rows={5}
                  className={`w-full border rounded-xl px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-violet-400 ${
                    errors.text ? 'border-red-400 bg-red-50' : 'border-gray-200'
                  }`}
                />
                <div className="flex justify-between mt-1">
                  {errors.text
                    ? <p className="text-xs text-red-500">{errors.text.message}</p>
                    : <span />}
                  <span className="text-xs text-gray-400 ml-auto">{textValue.length}/2000</span>
                </div>
              </div>
            </form>
          ) : (
            <>
              <div className="text-amber-400 text-lg tracking-wider">{stars}</div>
              <p className="text-gray-700 text-sm leading-relaxed bg-gray-50 rounded-xl p-4 border border-gray-100">
                {review.text}
              </p>
            </>
          )}

          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">Risk Score</span>
            <RiskBar score={review.riskScore} />
          </div>

          {review.flags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {review.flags.map(f => <FlagBadge key={f} flag={f} />)}
            </div>
          )}

          {review.moderatorReason && (
            <div className="bg-red-50 border border-red-100 rounded-xl p-3 text-sm text-red-700">
              <span className="font-medium">Rejection reason: </span>{review.moderatorReason}
            </div>
          )}

          {!editing && review.status === 'pending' && (
            <div className="pt-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Rejection Reason <span className="text-red-500">*</span>
              </label>
              <textarea
                value={rejectReason}
                onChange={e => setRejectReason(e.target.value)}
                placeholder="Required if rejecting..."
                maxLength={500}
                rows={3}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-violet-400"
              />
            </div>
          )}
        </div>

        {/* Footer */}
        {editing ? (
          <div className="flex gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50">
            <button
              type="button"
              onClick={handleDiscard}
              className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-semibold text-sm hover:bg-gray-100 transition"
            >
              Discard
            </button>
            <button
              type="submit"
              form="edit-form"
              disabled={isSubmitting}
              className="flex-1 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-semibold text-sm transition disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : '✓ Save Changes'}
            </button>
          </div>
        ) : review.status === 'pending' && (
          <div className="flex gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50">
            <button
              disabled={busy}
              onClick={handleApprove}
              className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-sm transition disabled:opacity-50"
            >
              {busy ? '...' : '✓ Approve'}
            </button>
            <button
              disabled={busy}
              onClick={handleReject}
              className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white font-semibold text-sm transition disabled:opacity-50"
            >
              {busy ? '...' : '✕ Reject'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
