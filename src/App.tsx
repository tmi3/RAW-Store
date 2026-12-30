import { useCallback, useEffect, useRef, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Configurator } from './components/Configurator';
import { HomeView } from './components/HomeView';
import { Navbar } from './components/Navbar';
import { ProductsView } from './components/ProductsView';
import { Toast } from './components/Toast';
import { ZoomModal } from './components/ZoomModal';
import {
  OrderState,
  ProductId,
  Step,
  getDefaultColor,
  getDefaultPosition,
} from './types/store';

function createInitialState(): OrderState {
  return {
    step: 'home',
    product: null,
    designSvg: null,
    designPreviewName: null,
    place: 'front',
    customPhoto: null,
    compositeUrl: null,
    pos: { x: 0.49, y: 0.46, w: 0.25 },
    color: null,
    size: null,
    sizeAuto: null,
    heightCm: '',
    weightKg: '',
    name: '',
    phone: '',
    address: '',
    notes: '',
    msgs: [],
    aiUsed: false,
    aiDesc: '',
    aiBusy: false,
    customPrice: null,
    priceCurrency: 'SYP',
    shippingLocationId: null,
    readyDesignNumber: null,
    isCustomDesign: false,
  };
}

export default function App() {
  const [state, setState] = useState<OrderState>(createInitialState);
  const [zoomSrc, setZoomSrc] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      const saved = window.localStorage.getItem('rawstore-theme');
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
    } catch {
      // Ignore storage access errors
    }
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  });

  const applyThemeToDom = useCallback((dark: boolean) => {
    const root = document.documentElement;
    root.classList.toggle('dark', dark);
    root.setAttribute('data-theme', dark ? 'dark' : 'light');
    root.style.colorScheme = dark ? 'dark' : 'light';
    root.style.backgroundColor = dark ? '#000000' : '#ffffff';
    root.style.color = dark ? '#f4f4f4' : '#0b0b0b';
    if (document.body) {
      document.body.classList.toggle('dark', dark);
      document.body.style.backgroundColor = dark ? '#000000' : '#ffffff';
      document.body.style.color = dark ? '#f4f4f4' : '#0b0b0b';
    }
    try {
      window.localStorage.setItem('rawstore-theme', dark ? 'dark' : 'light');
    } catch {
      // Ignore storage access errors
    }
  }, []);

  useEffect(() => {
    applyThemeToDom(isDark);
  }, [isDark, applyThemeToDom]);

  const toggleTheme = useCallback(() => {
    const next = !isDark;
    applyThemeToDom(next);
    setIsDark(next);
  }, [isDark, applyThemeToDom]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
    }, 2600);
  }, []);

  const go = useCallback((step: Step) => {
    setState((prev) => ({ ...prev, step }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const selectProduct = useCallback((product: ProductId) => {
    const defColor = getDefaultColor(product);
    setState((prev) => ({
      ...prev,
      step: 'upload',
      product,
      designSvg: null,
      designPreviewName: null,
      customPhoto: null,
      compositeUrl: null,
      place: 'front',
      color: defColor,
      pos: getDefaultPosition(product, 'front', defColor, false),
      size: null,
      sizeAuto: null,
      notes: '',
      msgs: [],
      aiUsed: false,
      aiDesc: '',
      aiBusy: false,
      customPrice: null,
      priceCurrency: 'SYP',
      shippingLocationId: null,
      readyDesignNumber: product === 'hoodie' ? 20 : product === 'mug' ? 30 : 40,
      isCustomDesign: true,
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const buyReadyDesign = useCallback((slotIndex: number) => {
    const product: ProductId = 'hoodie';
    const readyColor =
      slotIndex === 0 || slotIndex === 2 || slotIndex === 4 || slotIndex === 9 || slotIndex === 10
        ? 'أبيض'
        : slotIndex === 1 ||
            slotIndex === 3 ||
            slotIndex === 6 ||
            slotIndex === 7 ||
            slotIndex === 8 ||
            slotIndex === 11
          ? 'أسود'
          : slotIndex === 5
            ? 'أسود وأبيض'
            : getDefaultColor(product);
    const readyPhoto =
      slotIndex === 0
        ? '/assets/aistudio/4F2CF901-705D-4D44-BB6F-5E52322D8498_4459b64d.jpeg'
        : slotIndex === 1
          ? '/assets/aistudio/9A9E7F09-808E-4C1E-9962-7B74EDDE3F09_74a368b2.jpeg'
          : slotIndex === 2
            ? '/assets/aistudio/D070038B-7CCE-4EC6-A4AB-72F7FC9D5784_2c5d6aa7.jpeg'
            : slotIndex === 3
              ? '/assets/aistudio/A5251C11-0125-402F-B45D-F68C9B04E27D_a4ded882.jpeg'
              : slotIndex === 4
                ? '/assets/aistudio/D8FD3F8D-C68B-4D18-9F15-DD80A71D6477_c5459685.jpeg'
                : slotIndex === 5
                  ? '/assets/aistudio/669F11F7-026A-4A63-BFF3-BE00C7242457_a3c004ff.jpeg'
                  : slotIndex === 6
                    ? '/assets/aistudio/DE4CB1D6-7DFD-4B3F-9F31-E90C6745B9F5_f4fee05e.jpeg'
                    : slotIndex === 7
                      ? '/src/assets/images/ready_design_8_clean_1797472216242.jpg'
                      : slotIndex === 8
                        ? '/src/assets/images/ready_design_9_clean_1797472198278.jpg'
                        : slotIndex === 9
                          ? '/src/assets/images/ready_design_10_clean_1797472198171.jpg'
                          : slotIndex === 10
                            ? '/assets/aistudio/65254E22-03B0-409C-BD9E-9278C22EDE7E_905e3cdf.jpeg'
                            : slotIndex === 11
                              ? '/assets/aistudio/CD3FE5B5-BC54-4C20-9E59-3E2FE490A0F4_a0c075a9.jpeg'
                              : null;
    const readyPrice = 2550;
    const readyPlace =
      slotIndex === 4 ||
      slotIndex === 6 ||
      slotIndex === 7 ||
      slotIndex === 9 ||
      slotIndex === 10 ||
      slotIndex === 11
        ? 'back'
        : 'front';
    setState((prev) => ({
      ...prev,
      step: 'size',
      product,
      designSvg: null,
      designPreviewName: `تصميم جاهز #${slotIndex + 1}`,
      customPhoto: readyPhoto,
      compositeUrl: null,
      place: readyPlace,
      color: readyColor,
      pos: getDefaultPosition(product, readyPlace, readyColor, Boolean(readyPhoto)),
      size: null,
      sizeAuto: null,
      heightCm: '',
      weightKg: '',
      notes:
        slotIndex === 0
          ? 'هودي ابيض لعيد التحرير (تصميم جاهز #1)'
          : slotIndex === 1
            ? 'هودي أسود سوريا حرة (تصميم جاهز #2)'
            : slotIndex === 2
              ? 'هودي أبيض لبّت لبُت (تصميم جاهز #3)'
              : slotIndex === 3
                ? 'هودي أسود Désiré Doué 14 (تصميم جاهز #4)'
                : slotIndex === 4
                  ? 'هودي أبيض الجامع الأموي (تصميم جاهز #5)'
                  : slotIndex === 5
                    ? '2 هودي أسود وأبيض للمرتبطين (تصميم جاهز #6)'
                    : slotIndex === 6
                      ? 'هودي أسود إيتاتشي (تصميم جاهز #7)'
                      : slotIndex === 7
                        ? 'هودي أسود خالد بن الوليد (تصميم جاهز #8)'
                        : slotIndex === 8
                          ? 'هودي أسود BMW M4 (تصميم جاهز #9)'
                          : slotIndex === 9
                            ? 'هودي أبيض WHY NOT ME! (تصميم جاهز #10)'
                            : slotIndex === 10
                              ? 'هودي أبيض صبر (تصميم جاهز #11)'
                              : slotIndex === 11
                                ? 'هودي أسود صبر (تصميم جاهز #12)'
                                : `طلب تصميم جاهز #${slotIndex + 1}`,
      msgs: [],
      aiUsed: false,
      aiDesc:
        slotIndex === 0
          ? 'هودي ابيض لعيد التحرير'
          : slotIndex === 1
            ? 'هودي أسود سوريا حرة'
            : slotIndex === 2
              ? 'هودي أبيض لبّت لبُت'
              : slotIndex === 3
                ? 'هودي أسود Désiré Doué 14'
                : slotIndex === 4
                  ? 'هودي أبيض الجامع الأموي'
                  : slotIndex === 5
                    ? '2 هودي أسود وأبيض للمرتبطين'
                    : slotIndex === 6
                      ? 'هودي أسود إيتاتشي'
                      : slotIndex === 7
                        ? 'هودي أسود خالد بن الوليد'
                        : slotIndex === 8
                          ? 'هودي أسود BMW M4'
                          : slotIndex === 9
                            ? 'هودي أبيض WHY NOT ME!'
                            : slotIndex === 10
                              ? 'هودي أبيض صبر'
                              : slotIndex === 11
                                ? 'هودي أسود صبر'
                                : `تصميم جاهز #${slotIndex + 1}`,
      aiBusy: false,
      customPrice: readyPrice,
      priceCurrency: 'SYP',
      shippingLocationId: null,
      readyDesignNumber: slotIndex + 1,
      isCustomDesign: false,
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const resetAll = useCallback(() => {
    setState(createInitialState());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const scrollToSection = useCallback((sectionId: string) => {
    setState((prev) => ({ ...prev, step: 'home' }));
    window.setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }, 60);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div
        data-theme={isDark ? 'dark' : 'light'}
        className={`${
          isDark ? 'dark' : ''
        } min-h-screen flex flex-col bg-white text-[#0b0b0b] dark:bg-black dark:text-[#f4f4f4] transition-colors duration-200`}
      >
        <Navbar
          currentStep={state.step}
          onNavigateHome={() => go('home')}
          onNavigateProducts={() => go('products')}
          onStartQuickDesign={(prod = 'hoodie') => selectProduct(prod)}
          onScrollToSection={scrollToSection}
        />

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          <AnimatePresence mode="wait">
            {state.step === 'home' && (
              <motion.div
                key="page-home"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              >
                <HomeView
                  onStartProducts={() => go('products')}
                  onSelectProduct={selectProduct}
                  onBuyReadyDesign={buyReadyDesign}
                  onZoom={setZoomSrc}
                />
              </motion.div>
            )}

            {state.step === 'products' && (
              <motion.div
                key="page-products"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              >
                <ProductsView
                  onSelectProduct={selectProduct}
                  onBackHome={() => go('home')}
                  onZoom={setZoomSrc}
                />
              </motion.div>
            )}

            {state.step !== 'home' && state.step !== 'products' && (
              <motion.div
                key="page-configurator"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              >
                <Configurator
                  state={state}
                  setState={setState}
                  onGo={go}
                  onResetAll={resetAll}
                  onToast={showToast}
                  onZoom={setZoomSrc}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <motion.footer
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="border-t border-[#dcdcdc] dark:border-[#2c2c2c] bg-white dark:bg-black transition-colors duration-200"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-[#6b6b6b] dark:text-[#9b9b9b]">
            <div className="flex items-center gap-3">
              <span className="font-display-en font-bold tracking-[0.2em] text-[#0b0b0b] dark:text-[#f4f4f4]">
                KIRO STORE
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-display-en tracking-[0.22em]">YOUR STYLE, OUR DESIGN.</span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <span className="font-semibold">صنع:</span>
                <motion.a
                  href="https://www.instagram.com/30.m._k?dmpr=amg0Y2JsOGIydWM5"
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ y: -2, scale: 1.03 }}
                  whileTap={{ scale: 0.95 }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0b0b0b] text-white dark:bg-[#1c1c1c] border border-[#0b0b0b] dark:border-[#343434] hover:border-amber-400/70 dark:hover:border-amber-200/60 hover:ring-2 hover:ring-amber-300/45 dark:hover:ring-amber-100/35 hover:shadow-[0_0_20px_2px_rgba(245,185,75,0.45)] dark:hover:shadow-[0_0_22px_2px_rgba(255,244,214,0.34)] transition-colors duration-200 cursor-pointer"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-3.5 h-3.5 text-white shrink-0"
                    aria-hidden="true"
                  >
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <circle cx="12" cy="12" r="4.5" />
                    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                  </svg>
                  <span dir="ltr" className="font-medium tracking-wide">
                    30.m._k
                  </span>
                </motion.a>
                <motion.a
                  href="https://www.instagram.com/tm.i3?jplx=MXFsdmNzNzEwdXEzeA%3D%3D&utm_source=qr"
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ y: -2, scale: 1.03 }}
                  whileTap={{ scale: 0.95 }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0b0b0b] text-white dark:bg-[#1c1c1c] border border-[#0b0b0b] dark:border-[#343434] hover:border-amber-400/70 dark:hover:border-amber-200/60 hover:ring-2 hover:ring-amber-300/45 dark:hover:ring-amber-100/35 hover:shadow-[0_0_20px_2px_rgba(245,185,75,0.45)] dark:hover:shadow-[0_0_22px_2px_rgba(255,244,214,0.34)] transition-colors duration-200 cursor-pointer"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-3.5 h-3.5 text-white shrink-0"
                    aria-hidden="true"
                  >
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <circle cx="12" cy="12" r="4.5" />
                    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                  </svg>
                  <span dir="ltr" className="font-medium tracking-wide">
                    tm.i3
                  </span>
                </motion.a>
              </div>
              <motion.button
                type="button"
                onClick={toggleTheme}
                aria-pressed={isDark}
                aria-label={isDark ? 'التبديل للوضع الفاتح' : 'التبديل للوضع الداكن'}
                whileHover={{ y: -2, scale: 1.03 }}
                whileTap={{ scale: 0.94 }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-[#141414] border border-[#dcdcdc] dark:border-[#2c2c2c] text-[#0b0b0b] dark:text-[#f4f4f4] hover:border-amber-400/70 dark:hover:border-amber-200/60 hover:ring-2 hover:ring-amber-300/45 dark:hover:ring-amber-100/35 hover:shadow-[0_0_20px_2px_rgba(245,185,75,0.45)] dark:hover:shadow-[0_0_22px_2px_rgba(255,244,214,0.34)] transition-colors duration-200 cursor-pointer"
              >
                <span className="inline-flex">
                  {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                </span>
                <span>{isDark ? 'فاتح' : 'داكن'}</span>
              </motion.button>
            </div>
          </div>
        </motion.footer>

        <ZoomModal src={zoomSrc} onClose={() => setZoomSrc(null)} />
        <Toast message={toastMsg} />
      </div>
    </MotionConfig>
  );
}
