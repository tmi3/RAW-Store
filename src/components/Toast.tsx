import React from 'react';
import { AnimatePresence, motion } from 'motion/react';

interface ToastProps {
  message: string | null;
}

export const Toast: React.FC<ToastProps> = ({ message }) => {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          key={message}
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 24, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 420, damping: 30 }}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl bg-[#0b0b0b] text-white dark:bg-[#f4f4f4] dark:text-[#0a0a0a] text-sm font-bold shadow-xl border border-black/10 dark:border-white/10 max-w-[90vw] text-center"
        >
          {message}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
