import {
  COLORS,
  DesignPosition,
  OrderState,
  PRODUCTS,
  Placement,
  ProductId,
  SIZE_RULES,
  SizeCode,
  formatPrice,
  getDefaultColor,
  getDefaultPosition,
  getRealPhotoUrl,
} from '../types/store';
import { SHIPPING_LOCATIONS, formatShippingFee, getShippingFeeSyp } from '../data/shippingLocations';

export function svgToDataUri(svg: string): string {
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

export function mockSvg(
  product: ProductId,
  colorHex: string,
  designSvg: string | null = null,
  place: Placement = 'front',
): string {
  const lite = /^#(f|e|d|c)/i.test(colorHex);
  const ln = lite ? 'rgba(0,0,0,.16)' : 'rgba(255,255,255,.10)';
  const du = designSvg ? svgToDataUri(designSvg) : '';

  if (product === 'mug') {
    const im = designSvg
      ? `<image href="${du}" x="92" y="130" width="156" height="156" filter="url(#fw)"/>`
      : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><defs>
<linearGradient id="cy" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset=".22" stop-color="#fff" stop-opacity=".35"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient>
<radialGradient id="bg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
<filter id="fw"><feTurbulence baseFrequency=".02" numOctaves="2" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2"/></filter></defs>
<rect width="400" height="400" fill="#e9e9e9"/><ellipse cx="170" cy="336" rx="130" ry="22" fill="url(#bg)"/>
<path d="M262 140q78-6 74 62t-76 66" fill="none" stroke="${colorHex}" stroke-width="24"/><path d="M262 140q78-6 74 62t-76 66" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="5" transform="translate(-4 -5)"/>
<path d="M65 80v228q105 42 210 0V80z" fill="${colorHex}"/><path d="M65 80v228q105 42 210 0V80z" fill="url(#cy)"/>
<ellipse cx="170" cy="80" rx="105" ry="22" fill="${colorHex}"/><ellipse cx="170" cy="80" rx="105" ry="22" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2"/><ellipse cx="170" cy="82" rx="94" ry="17" fill="#2b2b2b"/><ellipse cx="170" cy="88" rx="94" ry="14" fill="#000" opacity=".35"/>${im}</svg>`;
  }

  if (product === 'scarf') {
    const im = designSvg
      ? `<image href="${du}" x="108" y="96" width="184" height="184" filter="url(#fw)" opacity=".96"/>`
      : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="520" viewBox="0 0 400 520"><defs>
<linearGradient id="sc" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".2"/><stop offset=".3" stop-color="#fff" stop-opacity=".06"/><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient>
<filter id="fw"><feTurbulence baseFrequency=".02" numOctaves="2" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2"/></filter></defs>
<rect width="400" height="520" fill="#e9e9e9"/>
<rect x="64" y="24" width="272" height="398" rx="4" fill="${colorHex}"/>
<rect x="64" y="24" width="272" height="398" rx="4" fill="url(#sc)"/>
<g stroke="${colorHex}" stroke-width="5" stroke-linecap="round">${Array.from({ length: 22 }, (_, i) => `<line x1="${72 + i * 12}" y1="420" x2="${68 + i * 12}" y2="${478 + (i % 3) * 8}"/>`).join('')}</g>${im}</svg>`;
  }

  const isFront = place !== 'back';
  const im = designSvg
    ? isFront
      ? `<image href="${du}" x="125" y="105" width="150" height="150" filter="url(#fw)" opacity=".96"/>`
      : `<image href="${du}" x="85" y="80" width="230" height="230" filter="url(#fw)" opacity=".96"/>`
    : '';
  const bodyPath =
    'M135 42Q200 98 265 42L330 64Q372 92 385 172L392 332L335 340L322 244L318 418L82 418L78 244L65 340L8 332L15 172Q28 92 70 64Z';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="440" viewBox="0 0 400 440"><defs>
<path id="b" d="${bodyPath}"/>
<linearGradient id="sh" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".4"/><stop offset=".28" stop-color="#000" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity="${lite ? 0 : 0.07}"/><stop offset=".72" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient>
<linearGradient id="sv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>
<filter id="tx"><feTurbulence baseFrequency=".9" numOctaves="2" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .09 0"/></filter>
<filter id="fw"><feTurbulence baseFrequency=".025" numOctaves="2" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4"/></filter>
<filter id="bl"><feGaussianBlur stdDeviation="6"/></filter>
<clipPath id="cp"><use href="#b"/></clipPath></defs>
<rect width="400" height="440" fill="#e9e9e9"/><ellipse cx="200" cy="428" rx="150" ry="9" fill="#000" opacity=".25" filter="url(#bl)"/>
<path d="M128 44Q112-8 200-8T272 44Q200 104 128 44z" fill="${colorHex}"/><path d="M128 44Q112-8 200-8T272 44Q200 104 128 44z" fill="url(#sh)"/>
<use href="#b" fill="${colorHex}"/><g clip-path="url(#cp)"><rect width="400" height="440" fill="url(#sh)"/><rect width="400" height="440" fill="url(#sv)"/><rect width="400" height="440" filter="url(#tx)"/>
<g fill="none" stroke="${ln}" stroke-width="3" stroke-linecap="round"><path d="M70 70Q105 190 78 300"/><path d="M330 70Q295 190 322 300"/><path d="M40 150Q70 210 55 320"/><path d="M360 150Q330 210 345 320"/><path d="M150 250Q200 275 250 250"/></g>
${isFront ? `<path d="M120 320H280L300 396H100Z" fill="rgba(0,0,0,.08)" stroke="${ln}" stroke-width="3"/>` : ''}<path d="M82 404H318V420H82z" fill="${colorHex}"/><path d="M8 322h57v20H8zM335 322h57v20h-57z" fill="${colorHex}"/>
<g stroke="${ln}" stroke-width="2"><path d="M82 404H318M82 412H318M8 330H65M8 337H65M335 330H392M335 337H392" stroke-dasharray="2 4"/></g></g>
${isFront ? `<path d="M140 42Q200 90 260 42Q250 22 200 20Q150 22 140 42z" fill="#000" opacity=".4"/>
<path d="M172 80Q166 130 170 168M228 80Q234 130 230 168" fill="none" stroke="${lite ? '#999' : '#d8d8d8'}" stroke-width="4" stroke-linecap="round"/>` : `<path d="M135 42Q200 150 265 42Q240 114 200 120Q160 114 135 42Z" fill="${colorHex}"/><path d="M135 42Q200 150 265 42Q240 114 200 120Q160 114 135 42Z" fill="url(#sh)"/><path d="M135 42Q200 150 265 42" fill="none" stroke="${ln}" stroke-width="3"/>`}${im}</svg>`;
}

export function getProductPreviewSrc(
  product: ProductId,
  colorName: string | null = null,
  place: Placement = 'front',
  customPhoto: string | null = null,
): string {
  if (customPhoto) return customPhoto;
  const realPhoto = getRealPhotoUrl(product, colorName, place);
  if (realPhoto) return realPhoto;
  const activeColor = colorName || getDefaultColor(product);
  const colorHex = COLORS[product][activeColor] || COLORS[product][getDefaultColor(product)];
  return svgToDataUri(mockSvg(product, colorHex, null, place));
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

export function fileToDataUrl(file: File, maxDim = 1000): Promise<string | null> {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const iw = img.naturalWidth || img.width || maxDim;
      const ih = img.naturalHeight || img.height || maxDim;
      const k = Math.min(1, maxDim / Math.max(iw, ih));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(iw * k));
      canvas.height = Math.max(1, Math.round(ih * k));
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        URL.revokeObjectURL(url);
        resolve(null);
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const mime = file.type === 'image/jpeg' ? 'image/jpeg' : 'image/png';
      const out = canvas.toDataURL(mime, 0.88);
      URL.revokeObjectURL(url);
      resolve(out);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    img.src = url;
  });
}

export function wrapImageInDesignSvg(dataUrl: string): string {
  const safeHref = dataUrl
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><image href="${safeHref}" width="400" height="400" preserveAspectRatio="xMidYMid meet"/></svg>`;
}

export async function renderComposite(params: {
  product: ProductId;
  colorName: string | null;
  place: Placement;
  designSvg: string | null;
  pos: DesignPosition | null;
  customPhoto: string | null;
}): Promise<string | null> {
  const { product, colorName, place, designSvg, pos, customPhoto } = params;
  if (!designSvg) return null;

  const activeColor = colorName || getDefaultColor(product);
  const colorHex = COLORS[product][activeColor] || COLORS[product][getDefaultColor(product)];
  const baseMockSvg = mockSvg(product, colorHex, null, place)
    .replace(/\swidth="[^"]*"/i, '')
    .replace(/\sheight="[^"]*"/i, '')
    .replace(
      '<svg ',
      `<svg width="800" height="${product === 'mug' ? 800 : product === 'scarf' ? 1040 : 880}" `,
    );
  const realPhoto = getRealPhotoUrl(product, activeColor, place);
  const baseSrc = customPhoto || realPhoto || svgToDataUri(baseMockSvg);

  try {
    const [ph, ds] = await Promise.all([loadImage(baseSrc), loadImage(svgToDataUri(designSvg))]);
    const W = Math.min(900, ph.naturalWidth || 800);
    const H = Math.round((W * (ph.naturalHeight || 800)) / (ph.naturalWidth || 800));
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;

    ctx.drawImage(ph, 0, 0, W, H);
    const activePos = pos || getDefaultPosition(product, place, activeColor, Boolean(customPhoto));
    const dw = Math.max(1, Math.round(W * activePos.w));
    const dh = dw;
    const dx = Math.round(W * activePos.x - dw / 2);
    const dy = Math.round(H * activePos.y - dh / 2);

    const designCanvas = document.createElement('canvas');
    designCanvas.width = dw;
    designCanvas.height = dh;
    const dCtx = designCanvas.getContext('2d', { willReadFrequently: true });
    if (!dCtx) return null;
    dCtx.drawImage(ds, 0, 0, dw, dh);

    const dd = dCtx.getImageData(0, 0, dw, dh);
    const sx = Math.max(0, dx);
    const sy = Math.max(0, dy);
    const ex = Math.min(W, dx + dw);
    const ey = Math.min(H, dy + dh);

    if (ex > sx && ey > sy) {
      const pd = ctx.getImageData(sx, sy, ex - sx, ey - sy);
      const pw = ex - sx;
      const L = new Float32Array(pw * (ey - sy));
      let sum = 0;
      for (let i = 0; i < L.length; i++) {
        L[i] = 0.3 * pd.data[i * 4] + 0.59 * pd.data[i * 4 + 1] + 0.11 * pd.data[i * 4 + 2];
        sum += L[i];
      }
      const avg = sum / L.length;
      const den = Math.max(avg, 70);
      for (let j = 0; j < dh; j++) {
        for (let i = 0; i < dw; i++) {
          const px = dx + i - sx;
          const py = dy + j - sy;
          if (px < 0 || py < 0 || px >= pw || py >= ey - sy) continue;
          const sh = Math.min(1.3, Math.max(0.5, 1 + ((L[py * pw + px] - avg) / den) * 0.9));
          const o = (j * dw + i) * 4;
          dd.data[o] = Math.min(255, dd.data[o] * sh);
          dd.data[o + 1] = Math.min(255, dd.data[o + 1] * sh);
          dd.data[o + 2] = Math.min(255, dd.data[o + 2] * sh);
          dd.data[o + 3] = Math.round(dd.data[o + 3] * 0.95);
        }
      }
    }

    dCtx.putImageData(dd, 0, 0);
    ctx.drawImage(designCanvas, dx, dy);
    return canvas.toDataURL('image/jpeg', 0.9);
  } catch {
    return null;
  }
}

export async function buildExportPng(state: OrderState): Promise<Blob> {
  if (!state.product) {
    throw new Error('No product selected');
  }
  if (state.compositeUrl) {
    const img = await loadImage(state.compositeUrl);
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas context unavailable');
    ctx.drawImage(img, 0, 0);
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG export failed'))), 'image/png');
    });
  }

  const colorName = state.color || getDefaultColor(state.product);
  const directPhoto = state.customPhoto || getRealPhotoUrl(state.product, colorName, state.place);
  if (directPhoto) {
    try {
      const img = await loadImage(directPhoto);
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth || 800;
      canvas.height = img.naturalHeight || 800;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas context unavailable');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      return await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG export failed'))), 'image/png');
      });
    } catch {
      // Fallback to SVG mock below if real photo fails to load
    }
  }

  const colorHex =
    COLORS[state.product][colorName] || COLORS[state.product][getDefaultColor(state.product)];
  const svg = mockSvg(state.product, colorHex, state.designSvg, state.place);
  const vh = state.product === 'mug' ? 400 : state.product === 'scarf' ? 520 : 440;
  const img = await loadImage(svgToDataUri(svg));
  const canvas = document.createElement('canvas');
  canvas.width = 1000;
  canvas.height = (1000 * vh) / 400;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas context unavailable');
  ctx.fillStyle = '#e9e9e9';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG export failed'))), 'image/png');
  });
}

export function pickSize(heightStr: string, weightStr: string): SizeCode | null {
  const h = Number(heightStr);
  const w = Number(weightStr);
  if (!(h >= 120 && h <= 230 && w >= 30 && w <= 250)) {
    return null;
  }
  return (SIZE_RULES.find((r) => h <= r.h && w <= r.w) || SIZE_RULES[2]).s;
}

export function formatOrderText(state: OrderState): string {
  if (!state.product) return '';
  const pr = PRODUCTS[state.product];
  const isHoodie = state.product === 'hoodie';
  const desc = state.notes.trim() || state.aiDesc || 'تصميم مرفوع من العميل (الصورة مرفقة)';
  const color = state.color || getDefaultColor(state.product);
  const shippingLoc = state.shippingLocationId
    ? SHIPPING_LOCATIONS.find((l) => l.id === state.shippingLocationId)
    : undefined;
  const currency = state.priceCurrency || pr.currency;
  const basePrice = state.customPrice ?? pr.price;
  const shippingFee = shippingLoc
    ? currency === 'SYP'
      ? getShippingFeeSyp(shippingLoc.fee)
      : shippingLoc.fee
    : 0;
  const totalPrice = basePrice + shippingFee;

  return [
    '🖤 طلب جديد من KIRO STORE',
    '',
    `المنتج: ${pr.name}`,
    ...(state.readyDesignNumber ? [`رقم التصميم: ${state.readyDesignNumber}`] : []),
    `وصف التصميم: ${desc}`,
    `الاسم: ${state.name}`,
    ...(isHoodie ? [`المقاس: ${state.size || 'M'}`] : []),
    `اللون: ${color}`,
    ...(isHoodie ? [`موضع التصميم: ${state.place === 'back' ? 'الظهر' : 'الأمام'}`] : []),
    ...(isHoodie && state.heightCm && state.weightKg
      ? [`الطول: ${state.heightCm} سم`, `الوزن: ${state.weightKg} كغ`]
      : []),
    `سعر ${pr.name}: ${formatPrice(basePrice, currency)}`,
    ...(shippingLoc
      ? [
          `منطقة الشحن: ${shippingLoc.town} (${shippingLoc.city})`,
          `أجرة الشحن: ${formatShippingFee(shippingLoc.fee, currency)}`,
        ]
      : []),
    ...(state.address.trim() ? [`العنوان: ${state.address.trim()}`] : []),
    `الهاتف: ${state.phone}`,
    `السعر الإجمالي: ${formatPrice(totalPrice, currency)}`,
  ].join('\n');
}
