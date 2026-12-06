import React, { useEffect } from 'react';
import { X } from 'lucide-react';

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

  if (!src) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="تكبير معاينة المنتج"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 sm:p-8"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="إغلاق التكبير"
        className="absolute top-4 left-4 w-11 h-11 rounded-full bg-white text-[#0b0b0b] flex items-center justify-center shadow-lg hover:scale-105 transition-transform cursor-pointer"
      >
        <X className="w-5 h-5" />
      </button>
      <img
        src={src}
        alt="تكبير معاينة المنتج"
        referrerPolicy="no-referrer"
        onClick={(e) => e.stopPropagation()}
        className="max-w-full max-h-[88vh] bg-white rounded-2xl shadow-2xl object-contain"
      />
    </div>
  );
};
