import { useEffect } from 'react';

export type ToastType = 'success' | 'error' | 'info';

interface Props {
  message: string;
  type: ToastType;
  onClose: () => void;
}

const colors: Record<ToastType, string> = {
  success: 'bg-emerald-600',
  error:   'bg-red-600',
  info:    'bg-blue-600',
};

export function Toast({ message, type, onClose }: Props) {
  useEffect(() => {
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl text-white shadow-xl text-sm font-medium ${colors[type]} animate-slide-up`}>
      <span>{message}</span>
      <button onClick={onClose} className="ml-2 opacity-70 hover:opacity-100 text-lg leading-none">&times;</button>
    </div>
  );
}
