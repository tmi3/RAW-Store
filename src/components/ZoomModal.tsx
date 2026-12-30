import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

interface ZoomModalProps {
  src: string | null;
  onClose: () => void;
}

export const ZoomModal: React.FC<ZoomModalProps> = ({ src, onClose }) => {
  useEffect(() => {
    if (!src) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [src, onClose]);

  return (
    <AnimatePresence>
      {src && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="تكبير معاينة المنتج"
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4 sm:p-8"
        >
          <motion.button
            type="button"
            onClick={onClose}
            aria-label="إغلاق التكبير"
            initial={{ opacity: 0, scale: 0.7, rotate: -45 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.7, rotate: 45 }}
            whileHover={{ scale: 1.08, rotate: 90 }}
            whileTap={{ scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 400, damping: 24 }}
            className="absolute top-4 left-4 w-11 h-11 rounded-full bg-white text-[#0b0b0b] flex items-center justify-center shadow-lg hover:ring-4 hover:ring-amber-300/50 hover:shadow-[0_0_24px_3px_rgba(255,244,214,0.65)] transition-shadow duration-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </motion.button>
          <motion.img
            key={src}
            src={src}
            alt="تكبير معاينة المنتج"
            referrerPolicy="no-referrer"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.86, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 12 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="max-w-full max-h-[88vh] bg-white rounded-2xl shadow-2xl hover:shadow-[0_0_38px_4px_rgba(255,244,214,0.38)] transition-shadow duration-200 object-contain"
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
};
