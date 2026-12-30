import React from 'react';
import { motion } from 'motion/react';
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
  const isHome = currentStep === 'home';
  const isStudio = currentStep !== 'home' && currentStep !== 'products';

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="sticky top-0 z-30 border-b border-[#dcdcdc] dark:border-[#2c2c2c] bg-white/95 dark:bg-black/95 backdrop-blur-sm transition-colors duration-200"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <motion.button
          type="button"
          onClick={onNavigateHome}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 450, damping: 24 }}
          className="font-display-en text-xl sm:text-2xl font-bold tracking-[0.22em] text-[#0b0b0b] dark:text-[#f4f4f4] whitespace-nowrap shrink-0 cursor-pointer hover:opacity-85 hover:drop-shadow-[0_0_14px_rgba(245,185,75,0.65)] dark:hover:drop-shadow-[0_0_16px_rgba(255,244,214,0.55)] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b0b0b] dark:focus-visible:ring-[#f4f4f4] rounded px-1.5 py-0.5"
        >
          KIRO STORE
        </motion.button>

        {/* Zone 2: Clean single-line text nav links */}
        <nav className="hidden md:flex items-center gap-5 text-sm font-semibold text-[#6b6b6b] dark:text-[#9b9b9b]">
          <motion.button
            type="button"
            onClick={onNavigateHome}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.95 }}
            className={`relative whitespace-nowrap shrink-0 cursor-pointer px-2.5 py-1.5 rounded-lg transition-all duration-200 hover:text-[#0b0b0b] dark:hover:text-[#f4f4f4] hover:bg-amber-100/60 dark:hover:bg-white/10 hover:shadow-[0_0_18px_rgba(245,185,75,0.42)] dark:hover:shadow-[0_0_20px_rgba(255,244,214,0.3)] ${
              isHome ? 'text-[#0b0b0b] dark:text-[#f4f4f4]' : ''
            }`}
          >
            الرئيسية
            {isHome && (
              <motion.span
                layoutId="nav-active-underline"
                transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                className="absolute right-2.5 left-2.5 -bottom-0.5 h-0.5 rounded-full bg-[#0b0b0b] dark:bg-[#f4f4f4]"
              />
            )}
          </motion.button>
          <motion.button
            type="button"
            onClick={() => onScrollToSection('ready-designs')}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.95 }}
            className="relative whitespace-nowrap shrink-0 cursor-pointer px-2.5 py-1.5 rounded-lg transition-all duration-200 hover:text-[#0b0b0b] dark:hover:text-[#f4f4f4] hover:bg-amber-100/60 dark:hover:bg-white/10 hover:shadow-[0_0_18px_rgba(245,185,75,0.42)] dark:hover:shadow-[0_0_20px_rgba(255,244,214,0.3)]"
          >
            المنتجات
          </motion.button>
          <motion.button
            type="button"
            onClick={() => onStartQuickDesign('hoodie')}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.95 }}
            className={`relative whitespace-nowrap shrink-0 cursor-pointer px-2.5 py-1.5 rounded-lg transition-all duration-200 hover:text-[#0b0b0b] dark:hover:text-[#f4f4f4] hover:bg-amber-100/60 dark:hover:bg-white/10 hover:shadow-[0_0_18px_rgba(245,185,75,0.42)] dark:hover:shadow-[0_0_20px_rgba(255,244,214,0.3)] ${
              isStudio ? 'text-[#0b0b0b] dark:text-[#f4f4f4]' : ''
            }`}
          >
            استوديو التصميم
            {isStudio && (
              <motion.span
                layoutId="nav-active-underline"
                transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                className="absolute right-2.5 left-2.5 -bottom-0.5 h-0.5 rounded-full bg-[#0b0b0b] dark:bg-[#f4f4f4]"
              />
            )}
          </motion.button>
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="flex items-center shrink-0">
          <motion.button
            type="button"
            onClick={onNavigateProducts}
            whileHover={{ y: -2, scale: 1.02 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 450, damping: 24 }}
            className="px-5 py-2.5 text-sm font-bold rounded-xl bg-[#0b0b0b] text-white dark:bg-[#f4f4f4] dark:text-[#0a0a0a] hover:opacity-95 hover:ring-4 hover:ring-amber-300/45 dark:hover:ring-amber-100/35 hover:shadow-[0_0_26px_3px_rgba(245,185,75,0.52)] dark:hover:shadow-[0_0_30px_3px_rgba(255,244,214,0.42)] transition-shadow duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0b0b0b] dark:focus-visible:ring-[#f4f4f4]"
          >
            ابدأ تصميمك الآن
          </motion.button>
        </div>
      </div>
    </motion.header>
  );
};
