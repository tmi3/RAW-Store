import React, { useMemo, useState } from 'react';
import { ArrowLeft, ZoomIn } from 'lucide-react';
import { motion } from 'motion/react';
import { PRODUCTS, ProductId } from '../types/store';
import { mockSvg, svgToDataUri } from '../utils/mockup';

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
}> = Array.from({ length: 12 }, (_, idx) => ({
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
                    ? '/src/assets/images/ready_design_8_clean_1797472216242.jpg'
                    : idx === 8
                      ? '/src/assets/images/ready_design_9_clean_1797472198278.jpg'
                      : idx === 9
                        ? '/src/assets/images/ready_design_10_clean_1797472198171.jpg'
                        : idx === 10
                          ? '/assets/aistudio/65254E22-03B0-409C-BD9E-9278C22EDE7E_905e3cdf.jpeg'
                          : idx === 11
                            ? '/assets/aistudio/CD3FE5B5-BC54-4C20-9E59-3E2FE490A0F4_a0c075a9.jpeg'
                            : undefined,
  price: '2550 ل.س',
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
                        : idx === 10
                          ? 'هودي أبيض صبر'
                          : idx === 11
                            ? 'هودي أسود صبر'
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
  const [scarfFallback, setScarfFallback] = useState(false);

  const hoodieSvgFallback = useMemo(
    () => svgToDataUri(mockSvg('hoodie', '#111111', null, 'front')),
    [],
  );
  const mugSvgFallback = useMemo(
    () => svgToDataUri(mockSvg('mug', '#ffffff', null, 'front')),
    [],
  );
  const scarfSvgFallback = useMemo(
    () => svgToDataUri(mockSvg('scarf', '#b31217', null, 'front')),
    [],
  );

  const hoodiePreview = hoodieFallback
    ? hoodieSvgFallback
    : '/assets/aistudio/image_0545947f.png';
  const mugPreview = mugFallback
    ? mugSvgFallback
    : '/assets/aistudio/image_fe491545.png';
  const scarfPreview = scarfFallback
    ? scarfSvgFallback
    : '/assets/aistudio/image_8721fc48.png';

  return (
    <div className="space-y-16 sm:space-y-24 pb-12">
      {/* Section 1: Hero */}
      <section className="pt-8 sm:pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <div className="lg:col-span-12 text-center lg:text-right space-y-5">
            <motion.div
              initial={{ opacity: 0, y: 24, letterSpacing: '0.32em' }}
              animate={{ opacity: 1, y: 0, letterSpacing: '0.22em' }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="font-display-en text-5xl sm:text-6xl lg:text-7xl font-bold tracking-[0.22em] text-[#0b0b0b] dark:text-[#f4f4f4]"
            >
              KIRO STORE
            </motion.div>
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="font-display-en text-xs sm:text-sm tracking-[0.32em] text-[#6b6b6b] dark:text-[#9b9b9b] uppercase"
            >
              YOUR STYLE, OUR DESIGN.
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="text-3xl sm:text-5xl font-black text-[#0b0b0b] dark:text-[#f4f4f4] leading-tight [text-wrap:balance]"
            >
              مو بس ملابس…
              <span className="block mt-2">أنت بتصمم ستايلك بنفسك.</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="text-base sm:text-lg text-[#6b6b6b] dark:text-[#9b9b9b] max-w-xl mx-auto lg:mx-0 leading-relaxed"
            >
              ارفع تصميمك الخاص أو صمّمه بمساعدة KIRO AI، شاهد المعاينة الواقعية فوراً على الهودي أو الكوب، حدّد مقاسك ولونك المفضل، وأرسل طلبك بضغطة زر.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.36, ease: [0.16, 1, 0.3, 1] }}
              className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3"
            >
              <motion.button
                type="button"
                onClick={onStartProducts}
                whileHover={{ y: -2, scale: 1.03 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 450, damping: 24 }}
                className="kiro-glow-pulse group w-full sm:w-auto min-w-[220px] px-8 py-4 rounded-xl bg-[#0b0b0b] text-white dark:bg-[#f4f4f4] dark:text-[#0a0a0a] text-lg font-bold hover:opacity-95 hover:ring-4 hover:ring-amber-300/45 dark:hover:ring-amber-100/35 hover:shadow-[0_0_32px_4px_rgba(245,185,75,0.55)] dark:hover:shadow-[0_0_34px_4px_rgba(255,244,214,0.45)] transition-shadow duration-200 cursor-pointer inline-flex items-center justify-center gap-2"
              >
                <span>ابدأ تصميمك الآن</span>
                <ArrowLeft className="w-5 h-5 transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-x-1.5" />
              </motion.button>
            </motion.div>
          </div>

          {/* Showcase Mockups */}
          <div className="lg:col-span-12">
            <motion.div
              id="ready-designs"
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.42, ease: [0.16, 1, 0.3, 1] }}
              className="scroll-mt-24 bg-white dark:bg-[#161616] border border-[#dcdcdc] dark:border-[#2c2c2c] rounded-2xl p-2.5 sm:p-3"
            >
              <h2 className="text-lg sm:text-xl font-black text-[#0b0b0b] dark:text-[#f4f4f4] mb-2.5 px-1">
                تصاميم جاهزة
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
                {READY_DESIGN_SLOTS.map((slot, index) => (
                  <motion.div
                    key={slot.id}
                    initial={{ opacity: 0, y: 22, scale: 0.96 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true, amount: 0.08 }}
                    transition={{
                      duration: 0.42,
                      delay: (index % 4) * 0.055,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    whileHover={{ y: -5 }}
                    className="rounded-xl border border-[#dcdcdc] dark:border-[#2c2c2c] bg-[#fafafa] dark:bg-[#121212] p-3 flex flex-col justify-between gap-3 transition-colors duration-200 hover:border-amber-400/60 dark:hover:border-amber-200/50 hover:shadow-[0_0_24px_2px_rgba(245,185,75,0.32)] dark:hover:shadow-[0_0_26px_2px_rgba(255,244,214,0.24)]"
                  >
                    <div>
                      <div className="kiro-shimmer group relative aspect-[10/11] rounded-lg overflow-hidden bg-[#e9e9e9] dark:bg-[#242424] transition-all duration-200 hover:ring-2 hover:ring-amber-300/60 dark:hover:ring-amber-100/50 hover:shadow-[0_0_24px_3px_rgba(245,185,75,0.45)] dark:hover:shadow-[0_0_28px_3px_rgba(255,244,214,0.36)]">
                        <span className="pointer-events-none absolute top-2 right-2 z-10 inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#0b0b0b]/80 text-white border border-white/15 text-xs font-black tabular-nums shadow-sm backdrop-blur-xs">
                          {slot.idx + 1}
                        </span>
                        {slot.image && (
                          <>
                            <img
                              src={slot.image}
                              alt={`تصميم جاهز ${slot.idx + 1}`}
                              referrerPolicy="no-referrer"
                              onClick={() => slot.image && onZoom(slot.image)}
                              className="w-full h-full object-cover cursor-zoom-in transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-108 group-hover:brightness-105"
                            />
                            <span className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-[radial-gradient(circle_at_50%_30%,rgba(255,255,255,0.24),transparent_68%)]" />
                            <span className="pointer-events-none absolute bottom-2 left-2 inline-flex items-center justify-center w-7 h-7 rounded-lg bg-black/65 text-white opacity-0 group-hover:opacity-100 group-hover:scale-105 transition-all duration-200 shadow-[0_0_10px_rgba(255,255,255,0.25)]">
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
                    <motion.button
                      type="button"
                      disabled={!slot.image}
                      onClick={() => slot.image && onBuyReadyDesign(slot.idx)}
                      whileHover={slot.image ? { y: -1, scale: 1.02 } : undefined}
                      whileTap={slot.image ? { scale: 0.94 } : undefined}
                      className={`w-full py-2 px-3 rounded-lg text-xs sm:text-sm font-bold transition-shadow duration-200 ${
                        slot.image
                          ? 'bg-[#0b0b0b] text-white dark:bg-[#f4f4f4] dark:text-[#0a0a0a] hover:opacity-95 hover:ring-3 hover:ring-amber-300/45 dark:hover:ring-amber-100/35 hover:shadow-[0_0_22px_2px_rgba(245,185,75,0.5)] dark:hover:shadow-[0_0_24px_2px_rgba(255,244,214,0.38)] cursor-pointer'
                          : 'bg-[#e5e5e5] text-[#8a8a8a] dark:bg-[#222222] dark:text-[#6b6b6b] cursor-not-allowed'
                      }`}
                    >
                      {slot.image ? 'اشتري الآن' : 'قريباً'}
                    </motion.button>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Section 2: Featured Products */}
      <section className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-[#dcdcdc] dark:border-[#2c2c2c] pb-4"
        >
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0b0b0b] dark:text-[#f4f4f4]">
              نفسك تصمم بنفسك؟
            </h2>
            <p className="text-sm text-[#6b6b6b] dark:text-[#9b9b9b] mt-1">
              اختر القطعة المناسبة وابدأ بتخصيص تصميمك عليها فوراً.
            </p>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {(['hoodie', 'mug', 'scarf'] as ProductId[]).map((pid, idx) => {
            const p = PRODUCTS[pid];
            const imgSrc =
              pid === 'hoodie' ? hoodiePreview : pid === 'mug' ? mugPreview : scarfPreview;
            return (
              <motion.div
                key={pid}
                initial={{ opacity: 0, y: 30, scale: 0.96 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{
                  duration: 0.5,
                  delay: idx * 0.1,
                  ease: [0.16, 1, 0.3, 1],
                }}
                whileHover={{ y: -7 }}
                className="bg-white dark:bg-[#161616] border border-[#dcdcdc] dark:border-[#2c2c2c] rounded-2xl p-5 sm:p-6 flex flex-col justify-between transition-colors duration-200 hover:border-amber-400/60 dark:hover:border-amber-200/50 hover:shadow-[0_0_28px_2px_rgba(245,185,75,0.34)] dark:hover:shadow-[0_0_32px_2px_rgba(255,244,214,0.25)]"
              >
                <div>
                  <button
                    type="button"
                    onClick={() => onZoom(imgSrc)}
                    className="kiro-shimmer group relative w-48 h-48 mx-auto rounded-xl bg-white overflow-hidden flex items-center justify-center cursor-zoom-in mb-5 transition-all duration-200 hover:ring-2 hover:ring-amber-300/60 dark:hover:ring-amber-100/50 hover:shadow-[0_0_30px_4px_rgba(245,185,75,0.48)] dark:hover:shadow-[0_0_34px_4px_rgba(255,244,214,0.38)]"
                  >
                    <span className="kiro-float pointer-events-none absolute top-2.5 right-2.5 z-10 inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#0b0b0b]/80 text-white border border-white/15 text-xs font-black tabular-nums shadow-sm backdrop-blur-xs">
                      {pid === 'hoodie' ? 20 : pid === 'mug' ? 30 : 40}
                    </span>
                    <img
                      src={imgSrc}
                      alt={`معاينة ${p.name}`}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        pid === 'hoodie'
                          ? setHoodieFallback(true)
                          : pid === 'mug'
                            ? setMugFallback(true)
                            : setScarfFallback(true)
                      }
                      className={`h-full w-full ${
                        pid === 'mug'
                          ? 'object-cover object-[50%_75%]'
                          : 'object-contain p-1'
                      } transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-108 group-hover:brightness-105`}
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
                      {pid === 'hoodie' ? '2600 ل.س' : pid === 'mug' ? '1000 ل.س' : '1500 ل.س'}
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
                  onClick={() => onSelectProduct(pid)}
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.95 }}
                  className="mt-6 w-full py-3.5 px-6 rounded-xl bg-[#0b0b0b] text-white dark:bg-[#f4f4f4] dark:text-[#0a0a0a] text-base font-bold hover:opacity-95 hover:ring-4 hover:ring-amber-300/45 dark:hover:ring-amber-100/35 hover:shadow-[0_0_28px_3px_rgba(245,185,75,0.52)] dark:hover:shadow-[0_0_32px_3px_rgba(255,244,214,0.42)] transition-shadow duration-200 cursor-pointer"
                >
                  صمم منتجك
                </motion.button>
              </motion.div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
