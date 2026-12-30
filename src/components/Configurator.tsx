import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Camera,
  Check,
  RotateCcw,
  Share2,
  Sparkles,
  Upload,
  ZoomIn,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  COLORS,
  OrderState,
  PRODUCTS,
  Placement,
  SIZE_LABELS,
  SizeCode,
  Step,
  WA_NUMBER,
  formatPrice,
  getDefaultColor,
  getDefaultPosition,
  getRealPhotoUrl,
} from '../types/store';
import {
  fileToDataUrl,
  formatOrderText,
  getProductPreviewSrc,
  mockSvg,
  pickSize,
  renderComposite,
  svgToDataUri,
  wrapImageInDesignSvg,
} from '../utils/mockup';
import {
  SHIPPING_CITIES,
  SHIPPING_LOCATIONS,
  formatShippingFee,
  getShippingFeeSyp,
  normalizeArabicSearch,
} from '../data/shippingLocations';

interface ConfiguratorProps {
  state: OrderState;
  setState: React.Dispatch<React.SetStateAction<OrderState>>;
  onGo: (step: Step) => void;
  onResetAll: () => void;
  onToast: (msg: string) => void;
  onZoom: (src: string) => void;
}

function FormattedReplyText({ text }: { text: string }) {
  const lines = text.split('\n');
  return (
    <div className="space-y-1">
      {lines.map((rawLine, idx) => {
        const line = rawLine.replace(/^\s*[-•*]\s+/, '• ');
        const parts = line.split(/(\*\*[^*]+\*\*)/g);
        return (
          <p key={idx} className="whitespace-pre-wrap leading-relaxed">
            {parts.map((part, pIdx) =>
              part.startsWith('**') && part.endsWith('**') ? (
                <strong key={pIdx} className="font-bold">
                  {part.slice(2, -2)}
                </strong>
              ) : (
                <React.Fragment key={pIdx}>{part}</React.Fragment>
              ),
            )}
          </p>
        );
      })}
    </div>
  );
}

export const Configurator: React.FC<ConfiguratorProps> = ({
  state,
  setState,
  onGo,
  onResetAll,
  onToast,
  onZoom,
}) => {
  const productId = state.product || 'hoodie';
  const product = PRODUCTS[productId];
  const effectivePrice = state.customPrice ?? product.price;
  const isHoodie = productId === 'hoodie';
  const activeColorName = state.color || getDefaultColor(productId);
  const activeColorHex = COLORS[productId][activeColorName] || COLORS[productId][getDefaultColor(productId)];

  const uploadInputRef = useRef<HTMLInputElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const summaryRef = useRef<HTMLDivElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [baseImgFailed, setBaseImgFailed] = useState(false);
  const [shippingCityFilter, setShippingCityFilter] = useState('');
  const [shippingQuery, setShippingQuery] = useState('');
  const aiReqIdRef = useRef(0);
  const [aiWaitStage, setAiWaitStage] = useState<0 | 1 | 2>(0);
  const [aiLastWasDesign, setAiLastWasDesign] = useState(false);

  useEffect(() => {
    return () => {
      aiReqIdRef.current += 1;
    };
  }, [productId]);

  useEffect(() => {
    if (!state.aiBusy) {
      setAiWaitStage(0);
      return;
    }
    setAiWaitStage(0);
    const t1 = window.setTimeout(() => setAiWaitStage(1), 2500);
    const t2 = window.setTimeout(() => setAiWaitStage(2), 6500);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [state.aiBusy]);

  const selectedShippingLocation = useMemo(
    () => SHIPPING_LOCATIONS.find((l) => l.id === state.shippingLocationId) || null,
    [state.shippingLocationId],
  );

  const currency = state.priceCurrency || product.currency;
  const shippingFee = selectedShippingLocation
    ? currency === 'SYP'
      ? getShippingFeeSyp(selectedShippingLocation.fee)
      : selectedShippingLocation.fee
    : 0;
  const totalPrice = effectivePrice + shippingFee;

  const filteredShippingLocations = useMemo(() => {
    const q = normalizeArabicSearch(shippingQuery);
    return SHIPPING_LOCATIONS.filter((loc) => {
      if (shippingCityFilter && loc.city !== shippingCityFilter) return false;
      if (!q) return true;
      return (
        normalizeArabicSearch(loc.town).includes(q) ||
        normalizeArabicSearch(loc.city).includes(q) ||
        normalizeArabicSearch(loc.branch).includes(q)
      );
    });
  }, [shippingCityFilter, shippingQuery]);

  const hasBuiltInPhoto = Boolean(getRealPhotoUrl(productId, activeColorName, state.place));
  const showTestPhotoBar =
    !hasBuiltInPhoto || (typeof window !== 'undefined' && window.location.hash === '#test');

  useEffect(() => {
    setBaseImgFailed(false);
  }, [productId, activeColorName, state.place, state.customPhoto]);

  // Re-render composite image whenever design, color, placement, position, or custom photo changes
  useEffect(() => {
    let cancelled = false;
    if (!state.designSvg) {
      setState((prev) => (prev.compositeUrl ? { ...prev, compositeUrl: null } : prev));
      return;
    }

    const timer = window.setTimeout(async () => {
      const comp = await renderComposite({
        product: productId,
        colorName: activeColorName,
        place: state.place,
        designSvg: state.designSvg,
        pos: state.pos,
        customPhoto: state.customPhoto,
      });
      if (!cancelled) {
        setState((prev) => ({ ...prev, compositeUrl: comp }));
      }
    }, 80);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [
    productId,
    activeColorName,
    state.place,
    state.designSvg,
    state.pos.x,
    state.pos.y,
    state.pos.w,
    state.customPhoto,
    setState,
  ]);

  const fallbackMockSrc = useMemo(
    () => svgToDataUri(mockSvg(productId, activeColorHex, state.designSvg, state.place)),
    [productId, activeColorHex, state.designSvg, state.place],
  );

  const basePreviewSrc = useMemo(
    () =>
      baseImgFailed
        ? fallbackMockSrc
        : getProductPreviewSrc(productId, activeColorName, state.place, state.customPhoto),
    [baseImgFailed, fallbackMockSrc, productId, activeColorName, state.place, state.customPhoto],
  );

  const previewSrc = state.compositeUrl || (state.designSvg ? fallbackMockSrc : basePreviewSrc);

  const isCustomDesign = Boolean(state.isCustomDesign);
  const stepsOrder: Step[] = isHoodie
    ? isCustomDesign
      ? ['upload', 'size', 'color', 'info', 'sum']
      : ['size', 'color', 'info', 'sum']
    : isCustomDesign
      ? ['upload', 'color', 'info', 'sum']
      : ['color', 'info', 'sum'];

  const stepLabels: Record<string, string> = {
    upload: 'التصميم',
    size: 'المقاس',
    color: 'اللون',
    info: 'معلومات الطلب',
    sum: 'تأكيد الطلب',
  };

  const handleDesignFile = async (file: File | undefined | null) => {
    if (!file) return;
    const dataUrl = await fileToDataUrl(file, 800);
    if (!dataUrl) {
      onToast('تعذر قراءة الصورة، جرّب صورة أخرى');
      return;
    }
    const svg = wrapImageInDesignSvg(dataUrl);
    const defaultPos = getDefaultPosition(
      productId,
      state.place,
      activeColorName,
      Boolean(state.customPhoto),
    );
    setState((prev) => ({
      ...prev,
      aiUsed: false,
      aiDesc: '',
      designSvg: svg,
      designPreviewName: file.name,
      pos: defaultPos,
    }));
  };

  const handleCustomPhoto = async (file: File | undefined | null) => {
    if (!file) {
      setState((prev) => ({
        ...prev,
        customPhoto: null,
        pos: getDefaultPosition(productId, prev.place, activeColorName, false),
      }));
      return;
    }
    const dataUrl = await fileToDataUrl(file, 1000);
    if (!dataUrl) {
      onToast('تعذر قراءة صورة المنتج، جرّب صورة أخرى');
      return;
    }
    setState((prev) => ({
      ...prev,
      customPhoto: dataUrl,
      pos: getDefaultPosition(productId, prev.place, activeColorName, true),
    }));
  };

  const handlePlacement = (place: Placement) => {
    setState((prev) => ({
      ...prev,
      place,
      pos: getDefaultPosition(productId, place, activeColorName, Boolean(prev.customPhoto)),
    }));
  };

  const handleResetPosition = () => {
    setState((prev) => ({
      ...prev,
      pos: getDefaultPosition(productId, prev.place, activeColorName, Boolean(prev.customPhoto)),
    }));
  };

  const handleAiSubmit = async (overridePrompt?: string) => {
    const q = (overridePrompt !== undefined ? overridePrompt : aiPrompt).trim();
    if (!q || state.aiBusy) return;

    const historyBefore = state.msgs
      .filter((m) => !m.isError)
      .slice(-12)
      .map(({ r, t }) => ({ r, t }));
    const looksLikeDesign =
      /صمم|ارسم|تصميم|عدل|تعديل|غيّر|غير|أضف|اضف|اكتب|شعار|لوجو|رسمة|design|draw|logo|svg|edit|make|create/i.test(
        q,
      );
    const reqId = ++aiReqIdRef.current;
    setAiLastWasDesign(looksLikeDesign);
    setAiPrompt('');
    setState((prev) => ({
      ...prev,
      aiBusy: true,
      msgs: [...prev.msgs, { r: 'u', t: q }],
    }));

    try {
      const res = await fetch('/api/ai-design', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product: productId,
          message: q,
          messages: historyBefore,
          aiUsed: state.aiUsed,
          currentDesign: state.aiUsed ? state.designSvg : undefined,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        reply?: string;
        svg?: string | null;
        place?: Placement | null;
        color?: string | null;
        error?: string;
      };

      if (!res.ok) {
        throw new Error(data.error || 'صار خطأ وما قدرت أجاوب هلق، جرّب مرة ثانية.');
      }

      const replyText = data.reply || 'تفضل التصميم 🖤';
      const generatedSvg = data.svg || null;

      if (aiReqIdRef.current !== reqId) return;

      setState((prev) => {
        const nextPlace: Placement =
          generatedSvg && isHoodie && (data.place === 'front' || data.place === 'back')
            ? data.place
            : prev.place;
        const nextColor =
          generatedSvg && data.color && COLORS[productId][data.color]
            ? data.color
            : prev.color || activeColorName;

        const nextMsgs = [...prev.msgs, { r: 'a' as const, t: replyText }];

        if (!generatedSvg) {
          return {
            ...prev,
            aiBusy: false,
            msgs: nextMsgs,
          };
        }

        return {
          ...prev,
          aiBusy: false,
          msgs: nextMsgs,
          place: nextPlace,
          color: nextColor,
          aiDesc: prev.aiUsed && prev.aiDesc ? `${prev.aiDesc} ← تعديل: ${q}` : q,
          aiUsed: true,
          designSvg: generatedSvg,
          designPreviewName: 'تصميم KIRO AI',
          pos: getDefaultPosition(productId, nextPlace, nextColor, Boolean(prev.customPhoto)),
        };
      });
    } catch (err) {
      if (aiReqIdRef.current !== reqId) return;
      const errMsg =
        err instanceof Error && err.message
          ? err.message
          : 'صار خطأ وما قدرت أجاوب هلق، جرّب مرة ثانية.';
      setState((prev) => ({
        ...prev,
        aiBusy: false,
        msgs: [...prev.msgs, { r: 'a', t: errMsg, isError: true }],
      }));
    }
  };

  const handleCalcSize = () => {
    const calculated = pickSize(state.heightCm, state.weightKg);
    if (!calculated) {
      onToast('رجاءً أدخل طولاً ووزناً صحيحين');
      return;
    }
    setState((prev) => ({
      ...prev,
      size: calculated,
      sizeAuto: calculated,
    }));
  };

  const handleSaveInfo = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = state.name.trim();
    const cleanPhone = state.phone.trim();
    if (!cleanName || cleanPhone.replace(/\D/g, '').length < 7) {
      onToast('رجاءً عبّي الاسم ورقم الهاتف');
      return;
    }
    if (!selectedShippingLocation) {
      onToast('رجاءً اختر موقعك لحساب أجرة الشحن');
      return;
    }
    setState((prev) => ({
      ...prev,
      name: cleanName,
      phone: cleanPhone,
    }));
    onGo('sum');
  };

  const copyTextSync = (text: string): boolean => {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.className = 'fixed opacity-0 pointer-events-none';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    ta.remove();
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(text).catch(() => {});
    }
    return ok;
  };

  const getSummaryDivText = (): string => {
    const el = summaryRef.current;
    if (!el) return formatOrderText(state);
    const rows = Array.from(el.querySelectorAll(':scope > div > div'));
    const lines = rows
      .map((row) => {
        const spans = row.querySelectorAll('span');
        if (spans.length >= 2) {
          const label = spans[0].textContent?.trim() ?? '';
          const value = spans[1].textContent?.trim() ?? '';
          return label && value ? `${label}: ${value}` : label || value;
        }
        return row.textContent?.trim() ?? '';
      })
      .filter(Boolean);
    return lines.length > 0 ? lines.join('\n') : formatOrderText(state);
  };

  const handleShareOrder = () => {
    const text = getSummaryDivText();
    copyTextSync(text);

    const waLink = document.createElement('a');
    waLink.href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;
    waLink.target = '_blank';
    waLink.rel = 'noopener noreferrer';
    document.body.appendChild(waLink);
    waLink.click();
    waLink.remove();

    onToast('تم نسخ ملخص الطلب وفتح واتساب مع الرسالة جاهزة في المحادثة ❤️');
    window.setTimeout(() => onGo('wait'), 500);
  };

  const handleBackStep = () => {
    if (state.step === 'upload') onGo('products');
    else if (state.step === 'size') onGo(isCustomDesign ? 'upload' : 'home');
    else if (state.step === 'color') onGo(isHoodie ? 'size' : isCustomDesign ? 'upload' : 'home');
    else if (state.step === 'info') onGo('color');
    else if (state.step === 'sum') onGo('info');
    else if (state.step === 'wait') onGo('sum');
  };

  const effectiveDescription =
    state.notes.trim() || state.aiDesc || 'تصميم مرفوع من العميل (الصورة مرفقة)';

  const quickQuestions = isHoodie
    ? ['شو المقاسات المتوفرة؟', 'كيف أغسل الهودي؟']
    : productId === 'scarf'
      ? ['شو الألوان المناسبة للطباعة على السكارف؟', 'كيف أعتني بالسكارف؟']
      : ['هل الكوب يتحمل الغسالة؟', 'شو الألوان المتوفرة؟'];

  // Terminal states: wait & done
  if (state.step === 'wait') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-xl mx-auto py-8 space-y-6"
      >
        <h2 className="text-2xl sm:text-3xl font-black text-[#0b0b0b] dark:text-[#f4f4f4]">
          خطوة أخيرة
        </h2>
        <div className="bg-white dark:bg-[#161616] border border-[#dcdcdc] dark:border-[#2c2c2c] rounded-2xl p-6 sm:p-8 space-y-6">
          <p className="text-base sm:text-lg leading-relaxed text-[#0b0b0b] dark:text-[#f4f4f4]">
            فتحنا لك واتساب.{' '}
            <strong className="font-black">
              طلبك لا يُعتبر مرسلاً حتى تضغط زر «إرسال» داخل واتساب.
            </strong>
          </p>
          <div className="space-y-3">
            <motion.button
              type="button"
              onClick={() => onGo('done')}
              whileHover={{ y: -2, scale: 1.01 }}
              whileTap={{ scale: 0.96 }}
              className="w-full py-4 px-6 rounded-xl bg-[#0b0b0b] text-white dark:bg-[#f4f4f4] dark:text-[#0a0a0a] text-lg font-bold hover:opacity-95 hover:ring-4 hover:ring-amber-300/45 dark:hover:ring-amber-100/35 hover:shadow-[0_0_28px_3px_rgba(245,185,75,0.52)] dark:hover:shadow-[0_0_32px_3px_rgba(255,244,214,0.42)] transition-shadow duration-200 cursor-pointer"
            >
              أرسلت الرسالة في واتساب
            </motion.button>
            <motion.button
              type="button"
              onClick={() => onGo('sum')}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.96 }}
              className="w-full py-3.5 px-6 rounded-xl border border-[#dcdcdc] dark:border-[#2c2c2c] text-base font-bold text-[#0b0b0b] dark:text-[#f4f4f4] hover:border-amber-400/70 dark:hover:border-amber-200/60 hover:ring-2 hover:ring-amber-300/45 dark:hover:ring-amber-100/35 hover:shadow-[0_0_20px_2px_rgba(245,185,75,0.42)] dark:hover:shadow-[0_0_22px_2px_rgba(255,244,214,0.32)] transition-all duration-200 cursor-pointer"
            >
              رجوع للملخص
            </motion.button>
          </div>
        </div>
      </motion.div>
    );
  }

  if (state.step === 'done') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 24 }}
        className="max-w-xl mx-auto py-8"
      >
        <div className="bg-white dark:bg-[#161616] border border-[#dcdcdc] dark:border-[#2c2c2c] rounded-2xl p-6 sm:p-10 text-center space-y-5">
          <motion.button
            type="button"
            onClick={() => onZoom(previewSrc)}
            initial={{ scale: 0.88, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.1 }}
            className="kiro-shimmer kiro-float group relative w-full max-w-[280px] mx-auto block rounded-xl overflow-hidden bg-[#e9e9e9] cursor-zoom-in transition-all duration-200 hover:ring-2 hover:ring-amber-300/60 dark:hover:ring-amber-100/50 hover:shadow-[0_0_30px_4px_rgba(245,185,75,0.48)] dark:hover:shadow-[0_0_34px_4px_rgba(255,244,214,0.38)]"
          >
            <img
              src={previewSrc}
              alt="التصميم المؤكد"
              referrerPolicy="no-referrer"
              className="w-full h-auto object-contain transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 group-hover:brightness-105"
            />
            <span className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-[radial-gradient(circle_at_50%_30%,rgba(255,255,255,0.24),transparent_68%)]" />
          </motion.button>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.18 }}
            className="space-y-2"
          >
            <h2 className="text-3xl font-black text-[#0b0b0b] dark:text-[#f4f4f4]">
              أهلاً فيك ❤️
            </h2>
            <p className="text-base font-bold text-[#0b0b0b] dark:text-[#f4f4f4]">
              تم تأكيد طلبك بنجاح من KIRO STORE 🖤
            </p>
            <p className="text-sm sm:text-base text-[#6b6b6b] dark:text-[#9b9b9b] leading-relaxed">
              شكراً لثقتك فينا واختيارك إلنا! رح نبدأ بتجهيز طلبك بأعلى جودة واهتمام بالتفاصيل، ورح نتواصل معك عند تجهيز الأوردر وتأكيد الشحن.
            </p>
          </motion.div>

          <div className="pt-2 border-t border-[#dcdcdc] dark:border-[#2c2c2c]">
            <div className="font-display-en text-xl font-bold tracking-[0.2em] text-[#0b0b0b] dark:text-[#f4f4f4]">
              KIRO STORE
            </div>
            <div className="font-display-en text-xs tracking-[0.28em] text-[#6b6b6b] dark:text-[#9b9b9b] mt-1">
              YOUR STYLE, OUR DESIGN.
            </div>
          </div>

          <motion.button
            type="button"
            onClick={onResetAll}
            whileHover={{ y: -2, scale: 1.01 }}
            whileTap={{ scale: 0.96 }}
            className="w-full py-4 px-6 rounded-xl border border-[#dcdcdc] dark:border-[#2c2c2c] text-base font-bold text-[#0b0b0b] dark:text-[#f4f4f4] hover:border-amber-400/70 dark:hover:border-amber-200/60 hover:ring-2 hover:ring-amber-300/45 dark:hover:ring-amber-100/35 hover:shadow-[0_0_20px_2px_rgba(245,185,75,0.42)] dark:hover:shadow-[0_0_22px_2px_rgba(255,244,214,0.32)] transition-all duration-200 cursor-pointer"
          >
            تصميم جديد
          </motion.button>
        </div>
      </motion.div>
    );
  }

  const currentIdx = stepsOrder.indexOf(state.step);

  return (
    <div className="max-w-5xl mx-auto py-4 space-y-6">
      {/* Top Progress Bar & Back Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#dcdcdc] dark:border-[#2c2c2c] pb-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleBackStep}
            className="group inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#dcdcdc] dark:border-[#2c2c2c] bg-white dark:bg-[#161616] text-sm font-bold text-[#0b0b0b] dark:text-[#f4f4f4] hover:border-amber-400/70 dark:hover:border-amber-200/60 hover:-translate-y-0.5 active:translate-y-0 hover:ring-2 hover:ring-amber-300/45 dark:hover:ring-amber-100/35 hover:shadow-[0_0_20px_2px_rgba(245,185,75,0.42)] dark:hover:shadow-[0_0_22px_2px_rgba(255,244,214,0.32)] transition-all duration-200 cursor-pointer shrink-0"
          >
            <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            <span>رجوع</span>
          </button>
          <div>
            <AnimatePresence mode="wait">
              <motion.h2
                key={state.step}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="text-xl sm:text-2xl font-black text-[#0b0b0b] dark:text-[#f4f4f4]"
              >
                {state.step === 'upload' && `صمّم ${product.name}`}
                {state.step === 'size' && 'اختيار المقاس'}
                {state.step === 'color' && 'شو اللون اللي بتحبه؟'}
                {state.step === 'info' && 'معلومات الاستلام'}
                {state.step === 'sum' && '🖤 طلبك جاهز!'}
              </motion.h2>
            </AnimatePresence>
          </div>
        </div>

        {/* Stepper */}
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-1 sm:pb-0">
          {stepsOrder.map((st, idx) => {
            const isCurrent = st === state.step;
            const isDone = idx < currentIdx;
            const canJump = idx < currentIdx;
            return (
              <motion.button
                key={st}
                type="button"
                disabled={!canJump}
                onClick={() => canJump && onGo(st)}
                whileHover={canJump ? { y: -1, scale: 1.03 } : undefined}
                whileTap={canJump ? { scale: 0.94 } : undefined}
                transition={{ type: 'spring', stiffness: 450, damping: 24 }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors duration-200 ${
                  isCurrent
                    ? 'bg-[#0b0b0b] text-white dark:bg-[#f4f4f4] dark:text-[#0a0a0a] shadow-[0_0_14px_rgba(245,185,75,0.35)] dark:shadow-[0_0_14px_rgba(255,244,214,0.28)]'
                    : isDone
                      ? 'bg-white dark:bg-[#161616] border border-[#dcdcdc] dark:border-[#2c2c2c] text-[#0b0b0b] dark:text-[#f4f4f4] cursor-pointer hover:border-amber-400/70 dark:hover:border-amber-200/60 hover:shadow-[0_0_16px_rgba(245,185,75,0.4)] dark:hover:shadow-[0_0_18px_rgba(255,244,214,0.28)]'
                      : 'text-[#6b6b6b] dark:text-[#9b9b9b] opacity-60 cursor-default'
                }`}
              >
                <span className="tabular-nums ml-1">{idx + 1}.</span>
                {stepLabels[st]}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Main 2-Column Studio Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left/Preview Column (Sticky on Desktop) */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-3">
          <div className="bg-white dark:bg-[#161616] border border-[#dcdcdc] dark:border-[#2c2c2c] rounded-2xl p-5">
            <div className="flex items-center justify-between text-xs text-[#6b6b6b] dark:text-[#9b9b9b] mb-3">
              <span>
                {product.name} · {activeColorName}
                {isHoodie ? ` · ${state.place === 'back' ? 'الظهر' : 'الأمام'}` : ''}
              </span>
              <span dir={currency === 'USD' ? 'ltr' : undefined} className="font-bold tabular-nums text-[#0b0b0b] dark:text-[#f4f4f4]">
                {formatPrice(effectivePrice, currency)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => onZoom(previewSrc)}
              className="kiro-shimmer group relative w-full rounded-xl overflow-hidden bg-[#e9e9e9] block cursor-zoom-in transition-all duration-200 hover:ring-2 hover:ring-amber-300/60 dark:hover:ring-amber-100/50 hover:shadow-[0_0_30px_4px_rgba(245,185,75,0.48)] dark:hover:shadow-[0_0_34px_4px_rgba(255,244,214,0.38)]"
            >
              <AnimatePresence mode="wait">
                <motion.img
                  key={previewSrc}
                  src={previewSrc}
                  alt="معاينة المنتج المباشرة"
                  referrerPolicy="no-referrer"
                  onError={() => {
                    if (state.compositeUrl) {
                      setState((prev) => ({ ...prev, compositeUrl: null }));
                    } else {
                      setBaseImgFailed(true);
                    }
                  }}
                  initial={{ opacity: 0.35, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0.2 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  className="w-full h-auto max-h-[440px] object-contain mx-auto transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04] group-hover:brightness-105"
                />
              </AnimatePresence>
              <span className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-[radial-gradient(circle_at_50%_30%,rgba(255,255,255,0.24),transparent_68%)]" />
              <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/70 text-white text-xs font-semibold opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-200 shadow-[0_0_12px_rgba(255,255,255,0.25)]">
                <ZoomIn className="w-3.5 h-3.5" />
                <span>تكبير</span>
              </span>
            </button>

            {/* Optional real product photo override bar (shown for #test or missing built-in photo) */}
            {state.step === 'upload' && showTestPhotoBar && (
              <div className="mt-3 pt-3 border-t border-[#dcdcdc] dark:border-[#2c2c2c] flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-2 px-3 rounded-xl border border-[#dcdcdc] dark:border-[#2c2c2c] text-xs font-bold text-[#0b0b0b] dark:text-[#f4f4f4] hover:border-amber-400/70 dark:hover:border-amber-200/60 hover:-translate-y-0.5 active:translate-y-0 hover:ring-2 hover:ring-amber-300/45 dark:hover:ring-amber-100/35 hover:shadow-[0_0_18px_2px_rgba(245,185,75,0.42)] dark:hover:shadow-[0_0_20px_2px_rgba(255,244,214,0.32)] transition-all duration-200 cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                  <span>
                    {state.customPhoto ? 'تغيير صورة المنتج' : 'جرّب على صورة منتج حقيقية من جهازك'}
                  </span>
                </button>
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(e) => {
                    void handleCustomPhoto(e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
                {state.customPhoto && (
                  <button
                    type="button"
                    onClick={() => handleCustomPhoto(null)}
                    className="py-2 px-3 rounded-xl border border-[#dcdcdc] dark:border-[#2c2c2c] text-xs font-bold text-[#6b6b6b] dark:text-[#9b9b9b] hover:text-[#0b0b0b] dark:hover:text-[#f4f4f4] hover:border-amber-400/70 dark:hover:border-amber-200/60 hover:-translate-y-0.5 hover:shadow-[0_0_16px_rgba(245,185,75,0.38)] dark:hover:shadow-[0_0_18px_rgba(255,244,214,0.28)] transition-all duration-200 cursor-pointer"
                  >
                    إلغاء الصورة
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right/Controls Column */}
        <div className="lg:col-span-7 space-y-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={state.step}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 12 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-4"
            >
              {/* STEP: UPLOAD */}
              {state.step === 'upload' && (
            <>
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  handleDesignFile(e.dataTransfer.files?.[0]);
                }}
                className={`bg-white dark:bg-[#161616] border rounded-2xl p-6 space-y-4 transition-colors ${
                  isDragging
                    ? 'border-[#0b0b0b] dark:border-[#f4f4f4] bg-[#f6f6f6] dark:bg-[#1f1f1f]'
                    : 'border-[#dcdcdc] dark:border-[#2c2c2c]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-base font-bold text-[#0b0b0b] dark:text-[#f4f4f4]">
                      ارفع صورة تصميمك
                    </p>
                    <p className="text-sm text-[#6b6b6b] dark:text-[#9b9b9b]">
                      يفضّل ملف PNG بخلفية شفافة وبجودة عالية. يمكنك سحب الصورة وإفلاتها هنا.
                    </p>
                  </div>
                  <span
                    dir={currency === 'USD' ? 'ltr' : undefined}
                    className="shrink-0 text-sm font-black tabular-nums px-3 py-1 rounded-lg bg-[#f6f6f6] dark:bg-[#0a0a0a] border border-[#dcdcdc] dark:border-[#2c2c2c] text-[#0b0b0b] dark:text-[#f4f4f4]"
                  >
                    {formatPrice(effectivePrice, currency)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => uploadInputRef.current?.click()}
                  className="w-full py-4 px-6 rounded-xl bg-[#0b0b0b] text-white dark:bg-[#f4f4f4] dark:text-[#0a0a0a] text-base sm:text-lg font-bold hover:opacity-95 hover:-translate-y-0.5 active:translate-y-0 hover:ring-4 hover:ring-amber-300/45 dark:hover:ring-amber-100/35 hover:shadow-[0_0_28px_3px_rgba(245,185,75,0.52)] dark:hover:shadow-[0_0_32px_3px_rgba(255,244,214,0.42)] transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  <Upload className="w-5 h-5" />
                  <span>{state.designSvg ? 'تغيير الصورة' : 'رفع صورة التصميم'}</span>
                </button>
                <input
                  ref={uploadInputRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(e) => {
                    void handleDesignFile(e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
                {state.designPreviewName && (
                  <p className="text-xs text-[#6b6b6b] dark:text-[#9b9b9b]">
                    التصميم الحالي: {state.designPreviewName}
                  </p>
                )}
              </div>

              {/* KIRO AI Designer & Assistant Card */}
              <div className="bg-white dark:bg-[#161616] border border-[#dcdcdc] dark:border-[#2c2c2c] rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#0b0b0b] dark:text-[#f4f4f4]" />
                    <p className="text-base font-bold text-[#0b0b0b] dark:text-[#f4f4f4]">
                      KIRO AI: صمّم أو اسأل
                    </p>
                  </div>
                </div>

                {state.msgs.length > 0 && (
                  <div className="space-y-2.5 max-h-60 overflow-y-auto rounded-xl bg-[#f6f6f6] dark:bg-[#0a0a0a] p-3.5 border border-[#dcdcdc] dark:border-[#2c2c2c]">
                    {state.msgs.slice(-4).map((msg, i) => (
                      <motion.div
                        key={`${i}-${msg.r}-${msg.t.slice(0, 12)}`}
                        initial={{ opacity: 0, y: 8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                        className={`text-sm ${
                          msg.isError
                            ? 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg px-2.5 py-2'
                            : msg.r === 'u'
                              ? 'text-[#6b6b6b] dark:text-[#9b9b9b]'
                              : 'text-[#0b0b0b] dark:text-[#f4f4f4]'
                        }`}
                      >
                        {msg.r === 'u' ? (
                          <p className="whitespace-pre-wrap leading-relaxed">
                            <span className="font-bold">أنت: </span>
                            {msg.t}
                          </p>
                        ) : (
                          <FormattedReplyText text={msg.t} />
                        )}
                      </motion.div>
                    ))}
                    {state.aiBusy && (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center gap-2 text-xs sm:text-sm text-[#6b6b6b] dark:text-[#9b9b9b] pt-1"
                      >
                        <span className="inline-block w-2 h-2 rounded-full bg-amber-500 animate-pulse shrink-0" />
                        <span>
                          {aiWaitStage === 0
                            ? aiLastWasDesign
                              ? 'عم أشتغل على التصميم…'
                              : 'عم أجهزلك الرد…'
                            : aiWaitStage === 1
                              ? aiLastWasDesign
                                ? 'التصميم عم ياخد شوية وقت للتفاصيل، لحظات وبيجهز… ⏳'
                                : 'الرد عم ياخد شوية وقت، ثواني وبكون معك… ⏳'
                              : 'لسا عم أشتغل على طلبك — شكراً لصبرك، قرب يجهز… 🖤'}
                        </span>
                      </motion.div>
                    )}
                  </div>
                )}

                {state.msgs.length === 0 && (
                  <div className="flex flex-wrap gap-2">
                    {quickQuestions.map((q) => (
                      <button
                        key={q}
                        type="button"
                        disabled={state.aiBusy}
                        onClick={() => handleAiSubmit(q)}
                        className="px-3.5 py-2 rounded-xl border border-[#dcdcdc] dark:border-[#2c2c2c] text-xs sm:text-sm font-bold text-[#0b0b0b] dark:text-[#f4f4f4] hover:border-amber-400/70 dark:hover:border-amber-200/60 hover:-translate-y-0.5 active:translate-y-0 hover:ring-2 hover:ring-amber-300/45 dark:hover:ring-amber-100/35 hover:shadow-[0_0_18px_2px_rgba(245,185,75,0.42)] dark:hover:shadow-[0_0_20px_2px_rgba(255,244,214,0.32)] transition-all duration-200 cursor-pointer disabled:opacity-50"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                )}

                <textarea
                  rows={3}
                  disabled={state.aiBusy}
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleAiSubmit();
                    }
                  }}
                  placeholder={
                    state.aiUsed
                      ? 'اكتب التعديل أو سؤالك…'
                      : `اكتب فكرة التصميم، أو اسأل أي سؤال عن ${product.name}…`
                  }
                  className="w-full rounded-xl border border-[#dcdcdc] dark:border-[#2c2c2c] bg-[#f6f6f6] dark:bg-[#0a0a0a] px-4 py-3 text-sm text-[#0b0b0b] dark:text-[#f4f4f4] focus:outline-none focus:border-[#0b0b0b] dark:focus:border-[#f4f4f4] disabled:opacity-60"
                />

                <button
                  type="button"
                  disabled={state.aiBusy || !aiPrompt.trim()}
                  onClick={() => handleAiSubmit()}
                  className="w-full py-3.5 px-6 rounded-xl bg-[#0b0b0b] text-white dark:bg-[#f4f4f4] dark:text-[#0a0a0a] text-base font-bold hover:opacity-95 hover:-translate-y-0.5 active:translate-y-0 hover:ring-4 hover:ring-amber-300/45 dark:hover:ring-amber-100/35 hover:shadow-[0_0_28px_3px_rgba(245,185,75,0.52)] dark:hover:shadow-[0_0_32px_3px_rgba(255,244,214,0.42)] transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-none disabled:hover:ring-0"
                >
                  {state.aiBusy
                    ? aiWaitStage === 2
                      ? 'لحظات وبيجهز… ⏳'
                      : aiWaitStage === 1
                        ? 'ثواني وبكون معك… ⏳'
                        : 'عم أفكر… ✨'
                    : 'إرسال'}
                </button>
              </div>

              {isHoodie && (
                <div className="bg-white dark:bg-[#161616] border border-[#dcdcdc] dark:border-[#2c2c2c] rounded-2xl p-6 space-y-3">
                  <p className="text-base font-bold text-[#0b0b0b] dark:text-[#f4f4f4]">
                    مكان التصميم
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => handlePlacement('front')}
                      className={`py-3 px-4 rounded-xl font-bold text-sm sm:text-base transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 hover:ring-2 hover:ring-amber-300/45 dark:hover:ring-amber-100/35 hover:shadow-[0_0_20px_2px_rgba(245,185,75,0.45)] dark:hover:shadow-[0_0_22px_2px_rgba(255,244,214,0.34)] cursor-pointer ${
                        state.place !== 'back'
                          ? 'bg-[#0b0b0b] text-white dark:bg-[#f4f4f4] dark:text-[#0a0a0a] shadow-sm'
                          : 'border border-[#dcdcdc] dark:border-[#2c2c2c] text-[#0b0b0b] dark:text-[#f4f4f4] hover:border-amber-400/70 dark:hover:border-amber-200/60'
                      }`}
                    >
                      الأمام
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePlacement('back')}
                      className={`py-3 px-4 rounded-xl font-bold text-sm sm:text-base transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 hover:ring-2 hover:ring-amber-300/45 dark:hover:ring-amber-100/35 hover:shadow-[0_0_20px_2px_rgba(245,185,75,0.45)] dark:hover:shadow-[0_0_22px_2px_rgba(255,244,214,0.34)] cursor-pointer ${
                        state.place === 'back'
                          ? 'bg-[#0b0b0b] text-white dark:bg-[#f4f4f4] dark:text-[#0a0a0a] shadow-sm'
                          : 'border border-[#dcdcdc] dark:border-[#2c2c2c] text-[#0b0b0b] dark:text-[#f4f4f4] hover:border-amber-400/70 dark:hover:border-amber-200/60'
                      }`}
                    >
                      الظهر
                    </button>
                  </div>
                </div>
              )}

              {state.designSvg && (
                <div className="bg-white dark:bg-[#161616] border border-[#dcdcdc] dark:border-[#2c2c2c] rounded-2xl p-6 space-y-5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-[#0b0b0b] dark:text-[#f4f4f4]">
                      عدّل حجم ومكان التصميم على المنتج
                    </p>
                    <button
                      type="button"
                      onClick={handleResetPosition}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold text-[#6b6b6b] dark:text-[#9b9b9b] hover:text-[#0b0b0b] dark:hover:text-[#f4f4f4] hover:bg-amber-100/50 dark:hover:bg-white/10 hover:shadow-[0_0_14px_rgba(245,185,75,0.4)] dark:hover:shadow-[0_0_16px_rgba(255,244,214,0.28)] transition-all duration-200 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>إعادة ضبط</span>
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs text-[#6b6b6b] dark:text-[#9b9b9b]">
                        <span>الحجم</span>
                        <span className="tabular-nums font-bold">{Math.round(state.pos.w * 100)}%</span>
                      </div>
                      <input
                        dir="ltr"
                        type="range"
                        min={15}
                        max={80}
                        value={Math.round(state.pos.w * 100)}
                        onChange={(e) =>
                          setState((prev) => ({
                            ...prev,
                            pos: { ...prev.pos, w: Number(e.target.value) / 100 },
                          }))
                        }
                        className="raw-slider w-full"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs text-[#6b6b6b] dark:text-[#9b9b9b]">
                        <span>يمين / يسار</span>
                        <span className="tabular-nums font-bold">{Math.round(state.pos.x * 100)}%</span>
                      </div>
                      <input
                        dir="ltr"
                        type="range"
                        min={10}
                        max={90}
                        value={Math.round(state.pos.x * 100)}
                        onChange={(e) =>
                          setState((prev) => ({
                            ...prev,
                            pos: { ...prev.pos, x: Number(e.target.value) / 100 },
                          }))
                        }
                        className="raw-slider w-full"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs text-[#6b6b6b] dark:text-[#9b9b9b]">
                        <span>فوق / تحت</span>
                        <span className="tabular-nums font-bold">{Math.round(state.pos.y * 100)}%</span>
                      </div>
                      <input
                        dir="ltr"
                        type="range"
                        min={10}
                        max={90}
                        value={Math.round(state.pos.y * 100)}
                        onChange={(e) =>
                          setState((prev) => ({
                            ...prev,
                            pos: { ...prev.pos, y: Number(e.target.value) / 100 },
                          }))
                        }
                        className="raw-slider w-full"
                      />
                    </div>
                  </div>

                  <div className="space-y-2 pt-2">
                    <label
                      htmlFor="design-notes"
                      className="block text-sm font-bold text-[#0b0b0b] dark:text-[#f4f4f4]"
                    >
                      ملاحظات (اختياري)
                    </label>
                    <textarea
                      id="design-notes"
                      rows={2}
                      value={state.notes}
                      onChange={(e) =>
                        setState((prev) => ({ ...prev, notes: e.target.value }))
                      }
                      placeholder="مثال: أريد التصميم أصغر قليلاً"
                      className="w-full rounded-xl border border-[#dcdcdc] dark:border-[#2c2c2c] bg-[#f6f6f6] dark:bg-[#0a0a0a] px-4 py-3 text-sm text-[#0b0b0b] dark:text-[#f4f4f4] focus:outline-none focus:border-[#0b0b0b] dark:focus:border-[#f4f4f4]"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => onGo(isHoodie ? 'size' : 'color')}
                    className="w-full py-4 px-6 rounded-xl bg-[#0b0b0b] text-white dark:bg-[#f4f4f4] dark:text-[#0a0a0a] text-lg font-bold hover:opacity-95 hover:-translate-y-0.5 active:translate-y-0 hover:ring-4 hover:ring-amber-300/45 dark:hover:ring-amber-100/35 hover:shadow-[0_0_28px_3px_rgba(245,185,75,0.52)] dark:hover:shadow-[0_0_32px_3px_rgba(255,244,214,0.42)] transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer"
                  >
                    متابعة
                  </button>
                </div>
              )}
            </>
          )}

          {/* STEP: SIZE (Hoodie only) */}
          {state.step === 'size' && (
            <div className="space-y-4">
              <div className="bg-white dark:bg-[#161616] border border-[#dcdcdc] dark:border-[#2c2c2c] rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-base text-[#0b0b0b] dark:text-[#f4f4f4]">
                    حتى نختار المقاس المناسب إلك، خبرني عن طولك ووزنك.
                  </p>
                  <span
                    dir={currency === 'USD' ? 'ltr' : undefined}
                    className="shrink-0 text-sm font-black tabular-nums px-3 py-1 rounded-lg bg-[#f6f6f6] dark:bg-[#0a0a0a] border border-[#dcdcdc] dark:border-[#2c2c2c] text-[#0b0b0b] dark:text-[#f4f4f4]"
                  >
                    {formatPrice(effectivePrice, currency)}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="height-input"
                      className="block text-xs font-bold text-[#6b6b6b] dark:text-[#9b9b9b] mb-1"
                    >
                      الطول بالسنتيمتر
                    </label>
                    <input
                      id="height-input"
                      type="number"
                      inputMode="numeric"
                      placeholder="مثال: 175"
                      value={state.heightCm}
                      onChange={(e) =>
                        setState((prev) => ({ ...prev, heightCm: e.target.value }))
                      }
                      className="w-full rounded-xl border border-[#dcdcdc] dark:border-[#2c2c2c] bg-[#f6f6f6] dark:bg-[#0a0a0a] px-4 py-3 text-base text-[#0b0b0b] dark:text-[#f4f4f4] tabular-nums focus:outline-none focus:border-[#0b0b0b] dark:focus:border-[#f4f4f4]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="weight-input"
                      className="block text-xs font-bold text-[#6b6b6b] dark:text-[#9b9b9b] mb-1"
                    >
                      الوزن بالكيلوغرام
                    </label>
                    <input
                      id="weight-input"
                      type="number"
                      inputMode="numeric"
                      placeholder="مثال: 72"
                      value={state.weightKg}
                      onChange={(e) =>
                        setState((prev) => ({ ...prev, weightKg: e.target.value }))
                      }
                      className="w-full rounded-xl border border-[#dcdcdc] dark:border-[#2c2c2c] bg-[#f6f6f6] dark:bg-[#0a0a0a] px-4 py-3 text-base text-[#0b0b0b] dark:text-[#f4f4f4] tabular-nums focus:outline-none focus:border-[#0b0b0b] dark:focus:border-[#f4f4f4]"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCalcSize}
                  className="w-full py-4 px-6 rounded-xl bg-[#0b0b0b] text-white dark:bg-[#f4f4f4] dark:text-[#0a0a0a] text-lg font-bold hover:opacity-95 hover:-translate-y-0.5 active:translate-y-0 hover:ring-4 hover:ring-amber-300/45 dark:hover:ring-amber-100/35 hover:shadow-[0_0_28px_3px_rgba(245,185,75,0.52)] dark:hover:shadow-[0_0_32px_3px_rgba(255,244,214,0.42)] transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer"
                >
                  حدد المقاس
                </button>
              </div>

              {state.size && (
                <div className="bg-white dark:bg-[#161616] border border-[#dcdcdc] dark:border-[#2c2c2c] rounded-2xl p-6 space-y-4">
                  <p className="text-base font-bold text-[#0b0b0b] dark:text-[#f4f4f4]">
                    حسب طولك ووزنك، المقاس الأنسب إلك هو: {state.sizeAuto || state.size} 🖤
                  </p>
                  <p className="text-sm text-[#6b6b6b] dark:text-[#9b9b9b]">
                    بتقدر تأكد أو تغيّر المقاس:
                  </p>
                  <div className="grid grid-cols-3 gap-3">
                    {(['S', 'M', 'L'] as SizeCode[]).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setState((prev) => ({ ...prev, size: sz }))}
                        className={`py-3 px-2 rounded-xl font-bold text-sm transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 hover:ring-2 hover:ring-amber-300/45 dark:hover:ring-amber-100/35 hover:shadow-[0_0_20px_2px_rgba(245,185,75,0.45)] dark:hover:shadow-[0_0_22px_2px_rgba(255,244,214,0.34)] cursor-pointer ${
                          state.size === sz
                            ? 'bg-[#0b0b0b] text-white dark:bg-[#f4f4f4] dark:text-[#0a0a0a] shadow-sm'
                            : 'border border-[#dcdcdc] dark:border-[#2c2c2c] text-[#0b0b0b] dark:text-[#f4f4f4] hover:border-amber-400/70 dark:hover:border-amber-200/60'
                        }`}
                      >
                        {SIZE_LABELS[sz]}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => onGo('color')}
                    className="w-full py-4 px-6 rounded-xl bg-[#0b0b0b] text-white dark:bg-[#f4f4f4] dark:text-[#0a0a0a] text-lg font-bold hover:opacity-95 hover:-translate-y-0.5 active:translate-y-0 hover:ring-4 hover:ring-amber-300/45 dark:hover:ring-amber-100/35 hover:shadow-[0_0_28px_3px_rgba(245,185,75,0.52)] dark:hover:shadow-[0_0_32px_3px_rgba(255,244,214,0.42)] transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer"
                  >
                    تأكيد المقاس
                  </button>
                </div>
              )}
            </div>
          )}

          {/* STEP: COLOR */}
          {state.step === 'color' && (
            <div className="bg-white dark:bg-[#161616] border border-[#dcdcdc] dark:border-[#2c2c2c] rounded-2xl p-6 space-y-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-base font-bold text-[#0b0b0b] dark:text-[#f4f4f4]">
                    اختر لون {product.name}
                  </p>
                  <p className="text-sm text-[#6b6b6b] dark:text-[#9b9b9b] mt-1">
                    اللون المختار حالياً: <strong className="text-[#0b0b0b] dark:text-[#f4f4f4]">{activeColorName}</strong>
                  </p>
                </div>
                <span
                  dir={currency === 'USD' ? 'ltr' : undefined}
                  className="shrink-0 text-sm font-black tabular-nums px-3 py-1 rounded-lg bg-[#f6f6f6] dark:bg-[#0a0a0a] border border-[#dcdcdc] dark:border-[#2c2c2c] text-[#0b0b0b] dark:text-[#f4f4f4]"
                >
                  {formatPrice(effectivePrice, currency)}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-6 py-2">
                {Object.entries(COLORS[productId]).map(([colorName, hex]) => {
                  const isActive = colorName === activeColorName;
                  return (
                    <button
                      key={colorName}
                      type="button"
                      onClick={() => setState((prev) => ({ ...prev, color: colorName }))}
                      aria-label={colorName}
                      className="flex flex-col items-center gap-2 cursor-pointer group"
                    >
                      <span
                        style={{ backgroundColor: hex }}
                        className={`w-14 h-14 rounded-full border-3 flex items-center justify-center transition-all duration-200 group-hover:scale-110 group-hover:ring-4 group-hover:ring-amber-300/50 dark:group-hover:ring-amber-100/40 group-hover:shadow-[0_0_22px_3px_rgba(245,185,75,0.48)] dark:group-hover:shadow-[0_0_24px_3px_rgba(255,244,214,0.4)] ${
                          isActive
                            ? 'border-[#25d366] ring-2 ring-[#25d366]/30'
                            : 'border-[#dcdcdc] dark:border-[#2c2c2c]'
                        }`}
                      >
                        {isActive && (
                          <Check
                            className={`w-5 h-5 ${
                              /^#(f|e|d|c)/i.test(hex) ? 'text-[#0b0b0b]' : 'text-white'
                            }`}
                          />
                        )}
                      </span>
                      <span
                        className={`text-sm font-bold ${
                          isActive
                            ? 'text-[#0b0b0b] dark:text-[#f4f4f4]'
                            : 'text-[#6b6b6b] dark:text-[#9b9b9b]'
                        }`}
                      >
                        {colorName}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  setState((prev) => ({ ...prev, color: activeColorName }));
                  onGo('info');
                }}
                className="w-full py-4 px-6 rounded-xl bg-[#0b0b0b] text-white dark:bg-[#f4f4f4] dark:text-[#0a0a0a] text-lg font-bold hover:opacity-95 hover:-translate-y-0.5 active:translate-y-0 hover:ring-4 hover:ring-amber-300/45 dark:hover:ring-amber-100/35 hover:shadow-[0_0_28px_3px_rgba(245,185,75,0.52)] dark:hover:shadow-[0_0_32px_3px_rgba(255,244,214,0.42)] transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer"
              >
                متابعة
              </button>
            </div>
          )}

          {/* STEP: DELIVERY INFO */}
          {state.step === 'info' && (
            <form
              onSubmit={handleSaveInfo}
              className="bg-white dark:bg-[#161616] border border-[#dcdcdc] dark:border-[#2c2c2c] rounded-2xl p-6 space-y-4"
            >
              <div>
                <label
                  htmlFor="customer-name"
                  className="block text-sm font-bold text-[#0b0b0b] dark:text-[#f4f4f4] mb-1"
                >
                  الاسم الكامل
                </label>
                <input
                  id="customer-name"
                  type="text"
                  placeholder="الاسم الكامل"
                  value={state.name}
                  onChange={(e) => setState((prev) => ({ ...prev, name: e.target.value }))}
                  className="w-full rounded-xl border border-[#dcdcdc] dark:border-[#2c2c2c] bg-[#f6f6f6] dark:bg-[#0a0a0a] px-4 py-3 text-base text-[#0b0b0b] dark:text-[#f4f4f4] focus:outline-none focus:border-[#0b0b0b] dark:focus:border-[#f4f4f4]"
                />
              </div>

              <div>
                <label
                  htmlFor="customer-phone"
                  className="block text-sm font-bold text-[#0b0b0b] dark:text-[#f4f4f4] mb-1"
                >
                  رقم الهاتف
                </label>
                <input
                  id="customer-phone"
                  type="tel"
                  placeholder="رقم الهاتف"
                  value={state.phone}
                  onChange={(e) => setState((prev) => ({ ...prev, phone: e.target.value }))}
                  className="w-full rounded-xl border border-[#dcdcdc] dark:border-[#2c2c2c] bg-[#f6f6f6] dark:bg-[#0a0a0a] px-4 py-3 text-base text-[#0b0b0b] dark:text-[#f4f4f4] tabular-nums focus:outline-none focus:border-[#0b0b0b] dark:focus:border-[#f4f4f4]"
                />
              </div>

              <div>
                <label
                  htmlFor="shipping-location-select"
                  className="block text-sm font-bold text-[#0b0b0b] dark:text-[#f4f4f4] mb-1"
                >
                  وين الموقع؟ (لحساب أجرة الشحن)
                </label>
                <div className="space-y-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <select
                      aria-label="اختر المحافظة أو المدينة"
                      value={shippingCityFilter}
                      onChange={(e) => setShippingCityFilter(e.target.value)}
                      className="w-full rounded-xl border border-[#dcdcdc] dark:border-[#2c2c2c] bg-[#f6f6f6] dark:bg-[#0a0a0a] px-3 py-2.5 text-sm text-[#0b0b0b] dark:text-[#f4f4f4] focus:outline-none focus:border-[#0b0b0b] dark:focus:border-[#f4f4f4]"
                    >
                      <option value="">كل المحافظات والمدن</option>
                      {SHIPPING_CITIES.map((city) => (
                        <option key={city} value={city}>
                          {city}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      placeholder="ابحث عن منطقتك أو بلدتك…"
                      value={shippingQuery}
                      onChange={(e) => setShippingQuery(e.target.value)}
                      className="w-full rounded-xl border border-[#dcdcdc] dark:border-[#2c2c2c] bg-[#f6f6f6] dark:bg-[#0a0a0a] px-3 py-2.5 text-sm text-[#0b0b0b] dark:text-[#f4f4f4] focus:outline-none focus:border-[#0b0b0b] dark:focus:border-[#f4f4f4]"
                    />
                  </div>

                  <select
                    id="shipping-location-select"
                    value={state.shippingLocationId ?? ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      setState((prev) => ({
                        ...prev,
                        shippingLocationId: val ? Number(val) : null,
                      }));
                    }}
                    className="w-full rounded-xl border border-[#dcdcdc] dark:border-[#2c2c2c] bg-[#f6f6f6] dark:bg-[#0a0a0a] px-4 py-3 text-base text-[#0b0b0b] dark:text-[#f4f4f4] focus:outline-none focus:border-[#0b0b0b] dark:focus:border-[#f4f4f4]"
                  >
                    <option value="">
                      اختر منطقتك ({filteredShippingLocations.length})
                    </option>
                    {selectedShippingLocation &&
                      !filteredShippingLocations.some((l) => l.id === selectedShippingLocation.id) && (
                        <option value={selectedShippingLocation.id}>
                          {selectedShippingLocation.town} — {selectedShippingLocation.city} (
                          {selectedShippingLocation.branch}) —{' '}
                          {formatShippingFee(selectedShippingLocation.fee, currency)}
                        </option>
                      )}
                    {filteredShippingLocations.map((loc) => (
                      <option key={loc.id} value={loc.id}>
                        {loc.town} — {loc.city} ({loc.branch}) — {formatShippingFee(loc.fee, currency)}
                      </option>
                    ))}
                  </select>

                  <div className="rounded-xl border border-[#dcdcdc] dark:border-[#2c2c2c] bg-[#f6f6f6] dark:bg-[#0a0a0a] px-4 py-3 space-y-2 text-sm">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[#6b6b6b] dark:text-[#9b9b9b]">
                        سعر {product.name}
                      </span>
                      <span dir={currency === 'USD' ? 'ltr' : undefined} className="font-bold tabular-nums text-[#0b0b0b] dark:text-[#f4f4f4]">
                        {formatPrice(effectivePrice, currency)}
                      </span>
                    </div>
                    {selectedShippingLocation && (
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-[#6b6b6b] dark:text-[#9b9b9b]">
                          أجرة الشحن ({selectedShippingLocation.town} · {selectedShippingLocation.branch})
                        </span>
                        <span dir={currency === 'USD' ? 'ltr' : undefined} className="font-bold tabular-nums text-[#0b0b0b] dark:text-[#f4f4f4]">
                          {formatShippingFee(selectedShippingLocation.fee, currency)}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#dcdcdc] dark:border-[#2c2c2c]">
                      <span className="font-bold text-[#0b0b0b] dark:text-[#f4f4f4]">
                        السعر الإجمالي
                      </span>
                      <span dir={currency === 'USD' ? 'ltr' : undefined} className="font-black tabular-nums text-[#0b0b0b] dark:text-[#f4f4f4]">
                        {formatPrice(totalPrice, currency)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-4 px-6 rounded-xl bg-[#0b0b0b] text-white dark:bg-[#f4f4f4] dark:text-[#0a0a0a] text-lg font-bold hover:opacity-95 hover:-translate-y-0.5 active:translate-y-0 hover:ring-4 hover:ring-amber-300/45 dark:hover:ring-amber-100/35 hover:shadow-[0_0_28px_3px_rgba(245,185,75,0.52)] dark:hover:shadow-[0_0_32px_3px_rgba(255,244,214,0.42)] transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer"
              >
                عرض ملخص الطلب
              </button>
            </form>
          )}

          {/* STEP: SUMMARY */}
          {state.step === 'sum' && (
            <div className="space-y-4">
              <div
                ref={summaryRef}
                className="bg-white dark:bg-[#161616] border border-[#dcdcdc] dark:border-[#2c2c2c] rounded-2xl p-6"
              >
                <div className="divide-y divide-[#dcdcdc] dark:divide-[#2c2c2c] text-sm sm:text-base">
                  <div className="flex justify-between gap-4 py-2.5">
                    <span className="text-[#6b6b6b] dark:text-[#9b9b9b]">المنتج</span>
                    <span className="font-bold">{product.name}</span>
                  </div>
                  {state.readyDesignNumber != null && (
                    <div className="flex justify-between gap-4 py-2.5">
                      <span className="text-[#6b6b6b] dark:text-[#9b9b9b]">رقم التصميم</span>
                      <span className="font-bold tabular-nums">{state.readyDesignNumber}</span>
                    </div>
                  )}
                  <div className="flex justify-between gap-4 py-2.5">
                    <span className="text-[#6b6b6b] dark:text-[#9b9b9b]">وصف التصميم</span>
                    <span className="font-bold text-left">{effectiveDescription}</span>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <span className="text-[#6b6b6b] dark:text-[#9b9b9b]">الاسم الكامل</span>
                    <span className="font-bold">{state.name}</span>
                  </div>
                  {isHoodie && (
                    <>
                      <div className="flex justify-between gap-4 py-2.5">
                        <span className="text-[#6b6b6b] dark:text-[#9b9b9b]">المقاس</span>
                        <span className="font-bold">{state.size || 'M'}</span>
                      </div>
                      <div className="flex justify-between gap-4 py-2.5">
                        <span className="text-[#6b6b6b] dark:text-[#9b9b9b]">موضع التصميم</span>
                        <span className="font-bold">
                          {state.place === 'back' ? 'الظهر' : 'الأمام'}
                        </span>
                      </div>
                    </>
                  )}
                  <div className="flex justify-between gap-4 py-2.5">
                    <span className="text-[#6b6b6b] dark:text-[#9b9b9b]">اللون</span>
                    <span className="font-bold">{activeColorName}</span>
                  </div>
                  {isHoodie && state.heightCm && state.weightKg && (
                    <div className="flex justify-between gap-4 py-2.5">
                      <span className="text-[#6b6b6b] dark:text-[#9b9b9b]">الطول والوزن</span>
                      <span className="font-bold tabular-nums">
                        {state.heightCm} سم / {state.weightKg} كغ
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between gap-4 py-2.5">
                    <span className="text-[#6b6b6b] dark:text-[#9b9b9b]">رقم الهاتف</span>
                    <span className="font-bold tabular-nums" dir="ltr">
                      {state.phone}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <span className="text-[#6b6b6b] dark:text-[#9b9b9b]">سعر {product.name}</span>
                    <span dir={currency === 'USD' ? 'ltr' : undefined} className="font-bold tabular-nums">{formatPrice(effectivePrice, currency)}</span>
                  </div>
                  {selectedShippingLocation && (
                    <>
                      <div className="flex justify-between gap-4 py-2.5">
                        <span className="text-[#6b6b6b] dark:text-[#9b9b9b]">منطقة الشحن</span>
                        <span className="font-bold text-left">
                          {selectedShippingLocation.town} ({selectedShippingLocation.city})
                        </span>
                      </div>
                      <div className="flex justify-between gap-4 py-2.5">
                        <span className="text-[#6b6b6b] dark:text-[#9b9b9b]">أجرة الشحن</span>
                        <span dir={currency === 'USD' ? 'ltr' : undefined} className="font-bold tabular-nums">
                          {formatShippingFee(selectedShippingLocation.fee, currency)}
                        </span>
                      </div>
                    </>
                  )}
                  <div className="flex justify-between gap-4 pt-3 pb-1 text-lg">
                    <span className="font-bold text-[#6b6b6b] dark:text-[#9b9b9b]">السعر الإجمالي</span>
                    <span dir={currency === 'USD' ? 'ltr' : undefined} className="font-black tabular-nums">{formatPrice(totalPrice, currency)}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-[#161616] border border-[#dcdcdc] dark:border-[#2c2c2c] rounded-2xl p-6 space-y-3">
                <div className="space-y-3">
                  <p className="text-base font-bold text-[#0b0b0b] dark:text-[#f4f4f4]">
                    أرسل معلوماتك هنا 👇
                  </p>

                  <motion.button
                    type="button"
                    onClick={handleShareOrder}
                    whileHover={{ y: -2, scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    className="w-full py-4 px-5 rounded-xl bg-[#25d366] text-[#0b0b0b] text-base font-black hover:brightness-105 hover:ring-4 hover:ring-[#25d366]/45 hover:shadow-[0_0_32px_4px_rgba(37,211,102,0.58)] transition-shadow duration-200 cursor-pointer inline-flex items-center justify-center gap-2"
                  >
                    <Share2 className="w-5 h-5" />
                    <span>إرسال الطلب عبر واتساب</span>
                  </motion.button>

                  <p className="text-xs sm:text-sm text-[#6b6b6b] dark:text-[#9b9b9b] leading-relaxed">
                    عند الضغط يتم نسخ ملخص الطلب وفتح محادثة واتساب مع نص الطلب جاهزاً للإرسال.
                  </p>
                </div>
              </div>
            </div>
          )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
