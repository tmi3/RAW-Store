import React, { useMemo, useState } from 'react';
import { ArrowLeft, Upload, SlidersHorizontal, Send, ZoomIn } from 'lucide-react';
import { PRODUCTS, ProductId, formatPrice } from '../types/store';
import { getProductPreviewSrc, mockSvg, svgToDataUri } from '../utils/mockup';

interface HomeViewProps {
  onStartProducts: () => void;
  onSelectProduct: (product: ProductId) => void;
  onBuyReadyDesign: (slotIndex: number) => void;
  onZoom: (src: string) => void;
}

const READY_DESIGN_SLOTS: Array<{
  id: string;
  idx: number;
  image?: string;
  price?: string;
  description?: string;
}> = Array.from({ length: 10 }, (_, idx) => ({
  id: `ready-design-${idx + 1}`,
  idx,
  image:
    idx === 0
      ? '/assets/aistudio/4F2CF901-705D-4D44-BB6F-5E52322D8498_4459b64d.jpeg'
      : idx === 1
        ? '/assets/aistudio/9A9E7F09-808E-4C1E-9962-7B74EDDE3F09_74a368b2.jpeg'
        : idx === 2
          ? '/assets/aistudio/D070038B-7CCE-4EC6-A4AB-72F7FC9D5784_2c5d6aa7.jpeg'
          : idx === 3
            ? '/assets/aistudio/A5251C11-0125-402F-B45D-F68C9B04E27D_a4ded882.jpeg'
            : idx === 4
              ? '/assets/aistudio/D8FD3F8D-C68B-4D18-9F15-DD80A71D6477_c5459685.jpeg'
              : idx === 5
                ? '/assets/aistudio/669F11F7-026A-4A63-BFF3-BE00C7242457_a3c004ff.jpeg'
                : idx === 6
                  ? '/assets/aistudio/DE4CB1D6-7DFD-4B3F-9F31-E90C6745B9F5_f4fee05e.jpeg'
                  : idx === 7
                    ? '/assets/aistudio/11BFF0B7-78AE-4BE1-88D1-1D2027871F59_d191f650.jpeg'
                    : idx === 8
                      ? '/assets/aistudio/FDA033E5-CB6C-4209-82DF-40A83B9CC2E0_b1667fae.jpeg'
                      : idx === 9
                        ? '/assets/aistudio/53AEC791-4CE1-4F2D-8F14-D08E23C82B6E_b4da97b2.jpeg'
                        : undefined,
  price:
    idx === 0
      ? '2500 ل.س'
      : idx === 1
        ? '2400 ل.س'
        : idx === 2
          ? '2300 ل.س'
          : idx === 3 || idx === 8
            ? '2500 ل.س'
            : idx === 4
              ? '2300 ل.س'
              : idx === 5
                ? '4800 ل.س'
                : idx === 6 || idx === 7
                  ? '2400 ل.س'
                  : idx === 9
                    ? '2600 ل.س'
                    : undefined,
  description:
    idx === 0
      ? 'هودي ابيض لعيد التحرير'
      : idx === 1
        ? 'هودي أسود سوريا حرة'
        : idx === 2
          ? 'هودي أبيض لبّت لبُت'
          : idx === 3
            ? 'هودي أسود Désiré Doué 14'
            : idx === 4
              ? 'هودي أبيض الجامع الأموي'
              : idx === 5
                ? '2 هودي أسود وأبيض للمرتبطين'
                : idx === 6
                  ? 'هودي أسود إيتاتشي'
                  : idx === 7
                    ? 'هودي أسود خالد بن الوليد'
                    : idx === 8
                      ? 'هودي أسود BMW M4'
                      : idx === 9
                        ? 'هودي أبيض WHY NOT ME!'
                        : undefined,
}));

export const HomeView: React.FC<HomeViewProps> = ({
  onStartProducts,
  onSelectProduct,
  onBuyReadyDesign,
  onZoom,
}) => {
  const [hoodieFallback, setHoodieFallback] = useState(false);
  const [mugFallback, setMugFallback] = useState(false);

  const hoodieSvgFallback = useMemo(
    () => svgToDataUri(mockSvg('hoodie', '#111111', null, 'front')),
    [],
  );
  const mugSvgFallback = useMemo(
    () => svgToDataUri(mockSvg('mug', '#ffffff', null, 'front')),
    [],
  );

  const hoodiePreview = hoodieFallback
    ? hoodieSvgFallback
    : '/assets/aistudio/image_0545947f.png';
  const mugPreview = mugFallback
    ? mugSvgFallback
    : getProductPreviewSrc('mug', 'أبيض', 'front');

  return (
    <div className="space-y-16 sm:space-y-24 pb-12">
      {/* Section 1: Hero */}
      <section className="pt-8 sm:pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 text-center lg:text-right space-y-5">
            <div className="font-display-en text-5xl sm:text-6xl lg:text-7xl font-bold tracking-[0.22em] text-[#0b0b0b] dark:text-[#f4f4f4]">
              RAW STORE
            </div>
            <p className="font-display-en text-xs sm:text-sm tracking-[0.32em] text-[#6b6b6b] dark:text-[#9b9b9b] uppercase">
              YOUR STYLE, OUR DESIGN.
            </p>
            <h1 className="text-3xl sm:text-5xl font-black text-[#0b0b0b] dark:text-[#f4f4f4] leading-tight [text-wrap:balance]">
              مو بس ملابس…
              <span className="block mt-2">أنت بتصمم ستايلك بنفسك.</span>
            </h1>
            <p className="text-base sm:text-lg text-[#6b6b6b] dark:text-[#9b9b9b] max-w-xl mx-auto lg:mx-0 leading-relaxed">
              ارفع تصميمك الخاص أو صمّمه بمساعدة RAW AI، شاهد المعاينة الواقعية فوراً على الهودي أو الكوب، حدّد مقاسك ولونك المفضل، وأرسل طلبك بضغطة زر.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3">
              <button
                type="button"
                onClick={onStartProducts}
                className="group w-full sm:w-auto min-w-[220px] px-8 py-4 rounded-xl bg-[#0b0b0b] text-white dark:bg-[#f4f4f4] dark:text-[#0a0a0a] text-lg font-bold hover:opacity-95 hover:-translate-y-0.5 active:translate-y-0 hover:ring-4 hover:ring-[#0b0b0b]/15 dark:hover:ring-[#f4f4f4]/30 hover:shadow-[0_0_26px_rgba(11,11,11,0.28)] dark:hover:shadow-[0_0_30px_rgba(244,244,244,0.38)] transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer inline-flex items-center justify-center gap-2"
              >
                <span>ابدأ تصميمك الآن</span>
                <ArrowLeft className="w-5 h-5 transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-x-1" />
              </button>
            </div>
          </div>

          {/* Showcase Mockups */}
          <div className="lg:col-span-5">
            <div className="bg-white dark:bg-[#161616] border border-[#dcdcdc] dark:border-[#2c2c2c] rounded-2xl p-5 sm:p-6">
              <h2 className="text-lg sm:text-xl font-black text-[#0b0b0b] dark:text-[#f4f4f4] mb-4">
                تصاميم جاهزة
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[520px] overflow-y-auto pl-1">
                {READY_DESIGN_SLOTS.map((slot) => (
                  <div
                    key={slot.id}
                    className="rounded-xl border border-[#dcdcdc] dark:border-[#2c2c2c] bg-[#fafafa] dark:bg-[#121212] p-3 flex flex-col justify-between gap-3 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:border-[#0b0b0b]/40 dark:hover:border-[#f4f4f4]/40 hover:shadow-[0_0_22px_rgba(11,11,11,0.12)] dark:hover:shadow-[0_0_24px_rgba(255,255,255,0.15)]"
                  >
                    <div>
                      <div className="group relative aspect-[10/11] rounded-lg overflow-hidden bg-[#e9e9e9] dark:bg-[#242424] transition-all duration-200 hover:ring-2 hover:ring-[#0b0b0b]/25 dark:hover:ring-white/40 hover:shadow-[0_0_22px_rgba(11,11,11,0.2)] dark:hover:shadow-[0_0_26px_rgba(255,255,255,0.28)]">
                        {slot.image && (
                          <>
                            <img
                              src={slot.image}
                              alt={`تصميم جاهز ${slot.idx + 1}`}
                              referrerPolicy="no-referrer"
                              onClick={() => slot.image && onZoom(slot.image)}
                              className="w-full h-full object-cover cursor-zoom-in transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 group-hover:brightness-105"
                            />
                            <span className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-[radial-gradient(circle_at_50%_30%,rgba(255,255,255,0.24),transparent_68%)]" />
                            <span className="pointer-events-none absolute bottom-2 left-2 inline-flex items-center justify-center w-7 h-7 rounded-lg bg-black/65 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-[0_0_10px_rgba(255,255,255,0.25)]">
                              <ZoomIn className="w-3.5 h-3.5" />
                            </span>
                          </>
                        )}
                      </div>
                      <div className="mt-2.5 min-h-[56px] space-y-1">
                        {slot.price && (
                          <div className="text-sm font-black tabular-nums text-[#0b0b0b] dark:text-[#f4f4f4]">
                            {slot.price}
                          </div>
                        )}
                        {slot.description && (
                          <p className="text-xs text-[#6b6b6b] dark:text-[#9b9b9b] leading-snug">
                            {slot.description}
                          </p>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={!slot.image}
                      onClick={() => slot.image && onBuyReadyDesign(slot.idx)}
                      className={`w-full py-2 px-3 rounded-lg text-xs sm:text-sm font-bold transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        slot.image
                          ? 'bg-[#0b0b0b] text-white dark:bg-[#f4f4f4] dark:text-[#0a0a0a] hover:opacity-95 hover:-translate-y-0.5 active:translate-y-0 hover:ring-3 hover:ring-[#0b0b0b]/15 dark:hover:ring-[#f4f4f4]/30 hover:shadow-[0_0_18px_rgba(11,11,11,0.24)] dark:hover:shadow-[0_0_22px_rgba(244,244,244,0.34)] cursor-pointer'
                          : 'bg-[#e5e5e5] text-[#8a8a8a] dark:bg-[#222222] dark:text-[#6b6b6b] cursor-not-allowed'
                      }`}
                    >
                      {slot.image ? 'اشتري الآن' : 'قريباً'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Featured Products */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-[#dcdcdc] dark:border-[#2c2c2c] pb-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0b0b0b] dark:text-[#f4f4f4]">
              شو بدك تصمم؟
            </h2>
            <p className="text-sm text-[#6b6b6b] dark:text-[#9b9b9b] mt-1">
              اختر القطعة المناسبة وابدأ بتخصيص تصميمك عليها فوراً.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {(['hoodie', 'mug'] as ProductId[]).map((pid) => {
            const p = PRODUCTS[pid];
            const imgSrc = pid === 'hoodie' ? hoodiePreview : mugPreview;
            return (
              <div
                key={pid}
                className="bg-white dark:bg-[#161616] border border-[#dcdcdc] dark:border-[#2c2c2c] rounded-2xl p-5 sm:p-6 flex flex-col justify-between transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-[#0b0b0b]/40 dark:hover:border-[#f4f4f4]/40 hover:shadow-[0_0_26px_rgba(11,11,11,0.12)] dark:hover:shadow-[0_0_30px_rgba(255,255,255,0.16)]"
              >
                <div>
                  <button
                    type="button"
                    onClick={() => onZoom(imgSrc)}
                    className="group relative w-full aspect-[4/3] rounded-xl bg-[#e9e9e9] overflow-hidden flex items-center justify-center cursor-zoom-in mb-5 transition-all duration-200 hover:ring-2 hover:ring-[#0b0b0b]/25 dark:hover:ring-white/40 hover:shadow-[0_0_26px_rgba(11,11,11,0.2)] dark:hover:shadow-[0_0_30px_rgba(255,255,255,0.28)]"
                  >
                    <img
                      src={imgSrc}
                      alt={`معاينة ${p.name}`}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        pid === 'hoodie' ? setHoodieFallback(true) : setMugFallback(true)
                      }
                      className="h-full w-full object-contain transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 group-hover:brightness-105"
                    />
                    <span className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-[radial-gradient(circle_at_50%_30%,rgba(255,255,255,0.24),transparent_68%)]" />
                    <span className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/70 text-white text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-[0_0_12px_rgba(255,255,255,0.25)]">
                      <ZoomIn className="w-3.5 h-3.5" />
                      <span>تكبير</span>
                    </span>
                  </button>
                  <div className="flex items-center justify-between gap-4">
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
                  onClick={() => onSelectProduct(pid)}
                  className="mt-6 w-full py-3.5 px-6 rounded-xl bg-[#0b0b0b] text-white dark:bg-[#f4f4f4] dark:text-[#0a0a0a] text-base font-bold hover:opacity-95 hover:-translate-y-0.5 active:translate-y-0 hover:ring-4 hover:ring-[#0b0b0b]/15 dark:hover:ring-[#f4f4f4]/30 hover:shadow-[0_0_24px_rgba(11,11,11,0.26)] dark:hover:shadow-[0_0_28px_rgba(244,244,244,0.36)] transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer"
                >
                  صمم منتجك
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 3: How It Works */}
      <section id="how-it-works" className="space-y-6">
        <div className="border-b border-[#dcdcdc] dark:border-[#2c2c2c] pb-4">
          <h2 className="text-2xl sm:text-3xl font-black text-[#0b0b0b] dark:text-[#f4f4f4]">
            كيف تطلب تصميمك في 3 خطوات؟
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-[#161616] border border-[#dcdcdc] dark:border-[#2c2c2c] rounded-2xl p-6 space-y-3">
            <div className="flex items-center justify-between text-[#6b6b6b] dark:text-[#9b9b9b]">
              <span className="text-sm font-bold tabular-nums">01</span>
              <Upload className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-[#0b0b0b] dark:text-[#f4f4f4]">
              ارفع صورتك أو صمّم مع RAW AI
            </h3>
            <p className="text-sm text-[#6b6b6b] dark:text-[#9b9b9b] leading-relaxed">
              اختر الهودي أو الكوب وارفع ملف التصميم من جهازك أو اطلب من RAW AI رسم فكرتك فوراً.
            </p>
          </div>

          <div className="bg-white dark:bg-[#161616] border border-[#dcdcdc] dark:border-[#2c2c2c] rounded-2xl p-6 space-y-3">
            <div className="flex items-center justify-between text-[#6b6b6b] dark:text-[#9b9b9b]">
              <span className="text-sm font-bold tabular-nums">02</span>
              <SlidersHorizontal className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-[#0b0b0b] dark:text-[#f4f4f4]">
              عدّل الحجم والمقاس واللون
            </h3>
            <p className="text-sm text-[#6b6b6b] dark:text-[#9b9b9b] leading-relaxed">
              تحكّم بموضع وحجم الطباعة (أمام أو ظهر للهودي) واحسب مقاسك بدقة حسب الطول والوزن.
            </p>
          </div>

          <div className="bg-white dark:bg-[#161616] border border-[#dcdcdc] dark:border-[#2c2c2c] rounded-2xl p-6 space-y-3">
            <div className="flex items-center justify-between text-[#6b6b6b] dark:text-[#9b9b9b]">
              <span className="text-sm font-bold tabular-nums">03</span>
              <Send className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-[#0b0b0b] dark:text-[#f4f4f4]">
              أرسل الطلب عبر واتساب
            </h3>
            <p className="text-sm text-[#6b6b6b] dark:text-[#9b9b9b] leading-relaxed">
              احصل على ملخص كامل مع صورة التصميم النهائية وأرسلها مباشرة عبر واتساب للتنفيذ والشحن.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
