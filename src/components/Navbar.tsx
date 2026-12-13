import React from 'react';
import { ProductId, Step } from '../types/store';

interface NavbarProps {
  currentStep: Step;
  onNavigateHome: () => void;
  onNavigateProducts: () => void;
  onStartQuickDesign: (product?: ProductId) => void;
  onScrollToSection: (sectionId: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentStep,
  onNavigateHome,
  onNavigateProducts,
  onStartQuickDesign,
  onScrollToSection,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-[#dcdcdc] dark:border-[#2c2c2c] bg-[#f6f6f6]/95 dark:bg-[#0a0a0a]/95 backdrop-blur-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={onNavigateHome}
          className="font-display-en text-xl sm:text-2xl font-bold tracking-[0.22em] text-[#0b0b0b] dark:text-[#f4f4f4] whitespace-nowrap shrink-0 cursor-pointer hover:opacity-85 hover:drop-shadow-[0_0_14px_rgba(245,185,75,0.65)] dark:hover:drop-shadow-[0_0_16px_rgba(255,244,214,0.55)] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b0b0b] dark:focus-visible:ring-[#f4f4f4] rounded px-1.5 py-0.5"
        >
          KIRO STORE
        </button>

        {/* Zone 2: Clean single-line text nav links */}
        <nav className="hidden md:flex items-center gap-5 text-sm font-semibold text-[#6b6b6b] dark:text-[#9b9b9b]">
          <button
            type="button"
            onClick={onNavigateHome}
            className={`whitespace-nowrap shrink-0 cursor-pointer px-2.5 py-1.5 rounded-lg transition-all duration-200 hover:text-[#0b0b0b] dark:hover:text-[#f4f4f4] hover:bg-amber-100/60 dark:hover:bg-white/10 hover:shadow-[0_0_18px_rgba(245,185,75,0.42)] dark:hover:shadow-[0_0_20px_rgba(255,244,214,0.3)] hover:underline underline-offset-4 ${
              currentStep === 'home' ? 'text-[#0b0b0b] dark:text-[#f4f4f4]' : ''
            }`}
          >
            الرئيسية
          </button>
          <button
            type="button"
            onClick={() => onScrollToSection('ready-designs')}
            className="whitespace-nowrap shrink-0 cursor-pointer px-2.5 py-1.5 rounded-lg transition-all duration-200 hover:text-[#0b0b0b] dark:hover:text-[#f4f4f4] hover:bg-amber-100/60 dark:hover:bg-white/10 hover:shadow-[0_0_18px_rgba(245,185,75,0.42)] dark:hover:shadow-[0_0_20px_rgba(255,244,214,0.3)] hover:underline underline-offset-4"
          >
            المنتجات
          </button>
          <button
            type="button"
            onClick={() => onStartQuickDesign('hoodie')}
            className={`whitespace-nowrap shrink-0 cursor-pointer px-2.5 py-1.5 rounded-lg transition-all duration-200 hover:text-[#0b0b0b] dark:hover:text-[#f4f4f4] hover:bg-amber-100/60 dark:hover:bg-white/10 hover:shadow-[0_0_18px_rgba(245,185,75,0.42)] dark:hover:shadow-[0_0_20px_rgba(255,244,214,0.3)] hover:underline underline-offset-4 ${
              currentStep !== 'home' && currentStep !== 'products'
                ? 'text-[#0b0b0b] dark:text-[#f4f4f4]'
                : ''
            }`}
          >
            استوديو التصميم
          </button>
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onNavigateProducts}
            className="px-5 py-2.5 text-sm font-bold rounded-xl bg-[#0b0b0b] text-white dark:bg-[#f4f4f4] dark:text-[#0a0a0a] hover:opacity-95 hover:-translate-y-0.5 active:translate-y-0 hover:ring-4 hover:ring-amber-300/45 dark:hover:ring-amber-100/35 hover:shadow-[0_0_26px_3px_rgba(245,185,75,0.52)] dark:hover:shadow-[0_0_30px_3px_rgba(255,244,214,0.42)] transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0b0b0b] dark:focus-visible:ring-[#f4f4f4]"
          >
            ابدأ تصميمك الآن
          </button>
        </div>
      </div>
    </header>
  );
};
