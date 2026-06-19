import { useEffect } from 'react';
import { useController, useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { api } from '../api/reviewApi';
import type { ToastType } from './Toast';

const schema = z.object({
  productId: z.string().trim().min(1, 'Product ID is required'),
  author: z.string().trim().min(2, 'Author must be at least 2 characters').max(100),
  rating: z.number().min(1).max(5),
  text: z.string().trim().min(1, 'Review text is required').max(2000),
});

type FormValues = z.infer<typeof schema>;

interface Props {
  onClose: () => void;
  onAction: (msg: string, type: ToastType) => void;
  onRefetch: () => void;
}

export function AddReviewModal({ onClose, onAction, onRefetch }: Props) {
  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { productId: '', author: '', rating: 5, text: '' },
  });

  const { field: ratingField } = useController({ name: 'rating', control });
  const textValue = watch('text', '');

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  async function onSubmit(values: FormValues) {
    try {
      await api.createReview(values);
      onAction('Review submitted — status: pending', 'success');
      onRefetch();
      onClose();
    } catch (err) {
      onAction(err instanceof Error ? err.message : 'Failed to submit review', 'error');
    }
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-800 text-lg">Add New Review</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">&times;</button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="px-6 py-5 space-y-4">

            {/* Product ID */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Product ID <span className="text-red-500">*</span>
              </label>
              <input
                {...register('productId')}
                placeholder="e.g. prod-123"
                className={`w-full border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 ${
                  errors.productId ? 'border-red-400 bg-red-50' : 'border-gray-200'
                }`}
              />
              {errors.productId && <p className="mt-1 text-xs text-red-500">{errors.productId.message}</p>}
            </div>

            {/* Author */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Author <span className="text-red-500">*</span>
              </label>
              <input
                {...register('author')}
                placeholder="e.g. John Doe"
                className={`w-full border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 ${
                  errors.author ? 'border-red-400 bg-red-50' : 'border-gray-200'
                }`}
              />
              {errors.author && <p className="mt-1 text-xs text-red-500">{errors.author.message}</p>}
            </div>

            {/* Rating — controlled via useController */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Rating <span className="text-red-500">*</span>
              </label>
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

            {/* Review Text */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Review Text <span className="text-red-500">*</span>
              </label>
              <textarea
                {...register('text')}
                placeholder="Write the review content here..."
                rows={4}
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

            <p className="text-xs text-gray-400 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
              ⏳ New reviews are automatically set to <strong>pending</strong> and scored by the risk engine.
            </p>
          </div>

          {/* Footer */}
          <div className="flex gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-semibold text-sm hover:bg-gray-100 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-semibold text-sm transition disabled:opacity-50"
            >
              {isSubmitting ? 'Submitting...' : '+ Submit Review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
