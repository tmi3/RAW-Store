import React from 'react';

interface ToastProps {
  message: string | null;
}

export const Toast: React.FC<ToastProps> = ({ message }) => {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl bg-[#0b0b0b] text-white dark:bg-[#f4f4f4] dark:text-[#0a0a0a] text-sm font-bold shadow-xl border border-black/10 dark:border-white/10 max-w-[90vw] text-center"
    >
      {message}
    </div>
  );
};
