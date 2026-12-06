import React, { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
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
  });

  const svgFallbacks = useMemo(
    () => ({
      hoodie: svgToDataUri(mockSvg('hoodie', '#111111', null, 'front')),
      mug: svgToDataUri(mockSvg('mug', '#ffffff', null, 'front')),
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
  };

  return (
    <div className="max-w-4xl mx-auto py-4 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#0b0b0b] dark:text-[#f4f4f4]">
            شو بدك تصمم؟
          </h2>
          <p className="text-sm text-[#6b6b6b] dark:text-[#9b9b9b] mt-1">
            اختر المنتج الذي يناسب ذوقك لتبدأ رفع تصميمك أو تصميمه مع RAW AI.
          </p>
        </div>
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#dcdcdc] dark:border-[#2c2c2c] bg-white dark:bg-[#161616] text-sm font-bold text-[#0b0b0b] dark:text-[#f4f4f4] hover:border-[#0b0b0b] dark:hover:border-[#f4f4f4] transition-colors cursor-pointer shrink-0"
        >
          <ArrowRight className="w-4 h-4" />
          <span>رجوع</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {(['hoodie', 'mug'] as ProductId[]).map((key) => {
          const p = PRODUCTS[key];
          const src = previews[key];
          return (
            <div
              key={key}
              className="bg-white dark:bg-[#161616] border border-[#dcdcdc] dark:border-[#2c2c2c] rounded-2xl p-6 flex flex-col justify-between"
            >
              <div>
                <button
                  type="button"
                  onClick={() => onZoom(src)}
                  className="w-full max-w-[300px] mx-auto block rounded-xl overflow-hidden bg-[#e9e9e9] cursor-zoom-in mb-5"
                >
                  <img
                    src={src}
                    alt={`معاينة ${p.name}`}
                    referrerPolicy="no-referrer"
                    onError={() => setFallbacks((prev) => ({ ...prev, [key]: true }))}
                    className="w-full h-auto object-contain"
                  />
                </button>
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-2xl font-black text-[#0b0b0b] dark:text-[#f4f4f4]">
                    {p.name}
                  </h3>
                  <span className="text-xl font-black tabular-nums text-[#0b0b0b] dark:text-[#f4f4f4]">
                    {formatPrice(p.price)}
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

              <button
                type="button"
                onClick={() => onSelectProduct(key)}
                className="mt-6 w-full py-4 px-6 rounded-xl bg-[#0b0b0b] text-white dark:bg-[#f4f4f4] dark:text-[#0a0a0a] text-lg font-bold hover:opacity-90 transition-opacity cursor-pointer"
              >
                صمم منتجك
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
