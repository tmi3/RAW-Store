import React, { useMemo, useState } from 'react';
import { ArrowRight, ZoomIn } from 'lucide-react';
import { motion } from 'motion/react';
import { PRODUCTS, ProductId, formatPrice } from '../types/store';
import { getProductPreviewSrc, mockSvg, svgToDataUri } from '../utils/mockup';

interface ProductsViewProps {
  onSelectProduct: (product: ProductId) => void;
  onBackHome: () => void;
  onZoom: (src: string) => void;
}

export const ProductsView: React.FC<ProductsViewProps> = ({
  onSelectProduct,
  onBackHome,
  onZoom,
}) => {
  const [fallbacks, setFallbacks] = useState<Record<ProductId, boolean>>({
    hoodie: false,
    mug: false,
    scarf: false,
  });

  const svgFallbacks = useMemo(
    () => ({
      hoodie: svgToDataUri(mockSvg('hoodie', '#111111', null, 'front')),
      mug: svgToDataUri(mockSvg('mug', '#ffffff', null, 'front')),
      scarf: svgToDataUri(mockSvg('scarf', '#b31217', null, 'front')),
    }),
    [],
  );

  const previews: Record<ProductId, string> = {
    hoodie: fallbacks.hoodie
      ? svgFallbacks.hoodie
      : getProductPreviewSrc('hoodie', 'أسود', 'front'),
    mug: fallbacks.mug
      ? svgFallbacks.mug
      : getProductPreviewSrc('mug', 'أبيض', 'front'),
    scarf: fallbacks.scarf
      ? svgFallbacks.scarf
      : getProductPreviewSrc('scarf', 'أحمر', 'front'),
  };

  return (
    <div className="max-w-5xl mx-auto py-4 space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="flex items-center justify-between gap-4"
      >
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#0b0b0b] dark:text-[#f4f4f4]">
            شو بدك تصمم؟
          </h2>
          <p className="text-sm text-[#6b6b6b] dark:text-[#9b9b9b] mt-1">
            اختر المنتج الذي يناسب ذوقك لتبدأ رفع تصميمك أو تصميمه مع KIRO AI.
          </p>
        </div>
        <motion.button
          type="button"
          onClick={onBackHome}
          whileHover={{ y: -2, scale: 1.02 }}
          whileTap={{ scale: 0.95 }}
          className="group inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#dcdcdc] dark:border-[#2c2c2c] bg-white dark:bg-[#161616] text-sm font-bold text-[#0b0b0b] dark:text-[#f4f4f4] hover:border-amber-400/70 dark:hover:border-amber-200/60 hover:ring-2 hover:ring-amber-300/45 dark:hover:ring-amber-100/35 hover:shadow-[0_0_20px_2px_rgba(245,185,75,0.42)] dark:hover:shadow-[0_0_22px_2px_rgba(255,244,214,0.32)] transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer shrink-0"
        >
          <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          <span>رجوع</span>
        </motion.button>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {(['hoodie', 'mug', 'scarf'] as ProductId[]).map((key, idx) => {
          const p = PRODUCTS[key];
          const src = previews[key];
          return (
            <motion.div
              key={key}
              initial={{ opacity: 0, y: 28, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{
                duration: 0.48,
                delay: idx * 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
              whileHover={{ y: -6 }}
              className="bg-white dark:bg-[#161616] border border-[#dcdcdc] dark:border-[#2c2c2c] rounded-2xl p-6 flex flex-col justify-between transition-colors duration-200 hover:border-amber-400/60 dark:hover:border-amber-200/50 hover:shadow-[0_0_28px_2px_rgba(245,185,75,0.34)] dark:hover:shadow-[0_0_32px_2px_rgba(255,244,214,0.25)]"
            >
              <div>
                <button
                  type="button"
                  onClick={() => onZoom(src)}
                  className="kiro-shimmer group relative w-full max-w-[300px] mx-auto block rounded-xl overflow-hidden bg-[#e9e9e9] cursor-zoom-in mb-5 transition-all duration-200 hover:ring-2 hover:ring-amber-300/60 dark:hover:ring-amber-100/50 hover:shadow-[0_0_30px_4px_rgba(245,185,75,0.48)] dark:hover:shadow-[0_0_34px_4px_rgba(255,244,214,0.38)]"
                >
                  <img
                    src={src}
                    alt={`معاينة ${p.name}`}
                    referrerPolicy="no-referrer"
                    onError={() => setFallbacks((prev) => ({ ...prev, [key]: true }))}
                    className="w-full h-auto object-contain transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 group-hover:brightness-105"
                  />
                  <span className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-[radial-gradient(circle_at_50%_30%,rgba(255,255,255,0.24),transparent_68%)]" />
                  <span className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/70 text-white text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-[0_0_12px_rgba(255,255,255,0.25)]">
                    <ZoomIn className="w-3.5 h-3.5" />
                    <span>تكبير</span>
                  </span>
                </button>
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-2xl font-black text-[#0b0b0b] dark:text-[#f4f4f4]">
                    {p.name}
                  </h3>
                  <span className="text-xl font-black tabular-nums text-[#0b0b0b] dark:text-[#f4f4f4]">
                    {formatPrice(p.price, p.currency)}
                  </span>
                </div>
                <p className="text-sm sm:text-base text-[#6b6b6b] dark:text-[#9b9b9b] mt-2 leading-relaxed">
                  {p.description}
                </p>
                <div className="mt-3 text-xs text-[#6b6b6b] dark:text-[#9b9b9b] flex flex-wrap items-center gap-2">
                  <span>{p.material}</span>
                  <span aria-hidden="true">·</span>
                  <span>{p.care}</span>
                </div>
              </div>

              <motion.button
                type="button"
                onClick={() => onSelectProduct(key)}
                whileHover={{ y: -2, scale: 1.01 }}
                whileTap={{ scale: 0.96 }}
                className="mt-6 w-full py-4 px-6 rounded-xl bg-[#0b0b0b] text-white dark:bg-[#f4f4f4] dark:text-[#0a0a0a] text-lg font-bold hover:opacity-95 hover:ring-4 hover:ring-amber-300/45 dark:hover:ring-amber-100/35 hover:shadow-[0_0_28px_3px_rgba(245,185,75,0.52)] dark:hover:shadow-[0_0_32px_3px_rgba(255,244,214,0.42)] transition-shadow duration-200 cursor-pointer"
              >
                صمم منتجك
              </motion.button>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
