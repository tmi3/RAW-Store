export type ProductId = 'hoodie' | 'mug' | 'scarf';

export type Step =
  | 'home'
  | 'products'
  | 'upload'
  | 'size'
  | 'color'
  | 'info'
  | 'sum'
  | 'wait'
  | 'done';

export type Placement = 'front' | 'back';

export type SizeCode = 'S' | 'M' | 'L';

export interface ProductDef {
  id: ProductId;
  name: string;
  price: number;
  currency: 'USD' | 'SYP';
  description: string;
  material: string;
  care: string;
}

export interface DesignPosition {
  x: number;
  y: number;
  w: number;
}

export interface ChatMessage {
  r: 'u' | 'a';
  t: string;
  isError?: boolean;
}

export interface OrderState {
  step: Step;
  product: ProductId | null;
  designSvg: string | null;
  designPreviewName: string | null;
  place: Placement;
  customPhoto: string | null;
  compositeUrl: string | null;
  pos: DesignPosition;
  color: string | null;
  size: SizeCode | null;
  sizeAuto: SizeCode | null;
  heightCm: string;
  weightKg: string;
  name: string;
  phone: string;
  address: string;
  notes: string;
  msgs: ChatMessage[];
  aiUsed: boolean;
  aiDesc: string;
  aiBusy: boolean;
  customPrice?: number | null;
  priceCurrency?: 'USD' | 'SYP';
  shippingLocationId?: number | null;
  readyDesignNumber?: number | null;
  isCustomDesign?: boolean;
}

export const WA_NUMBER = '963968635504';

export function formatPrice(price: number, currency: 'USD' | 'SYP' = 'USD'): string {
  if (currency === 'SYP') {
    return `${Math.round(price)} ل.س`;
  }
  const rounded = Math.round(price * 100) / 100;
  return Number.isInteger(rounded) ? `$${rounded}` : `$${rounded.toFixed(2)}`;
}

export const PRODUCTS: Record<ProductId, ProductDef> = {
  hoodie: {
    id: 'hoodie',
    name: 'هودي',
    price: 2600,
    currency: 'SYP',
    description: 'هودي قطني ثقيل بقصّة عصرية، مريح ودافئ ومناسب لكل الأيام.',
    material: 'قطن ثقيل 100% عالي الجودة',
    care: 'طباعة حرارية ثابتة على الأمام أو الظهر',
  },
  mug: {
    id: 'mug',
    name: 'كوب',
    price: 1000,
    currency: 'SYP',
    description: 'كوب سيراميك عالي الجودة بطباعة واضحة تتحمل الاستخدام اليومي.',
    material: 'سيراميك فاخر مقاوم للحرارة',
    care: 'طباعة واضحة بألوان مشبعة وثابتة',
  },
  scarf: {
    id: 'scarf',
    name: 'سكارف احمر',
    price: 1500,
    currency: 'SYP',
    description: 'طباعة على سكارف احمر ناعم ودافئ بجودة عالية، ألوان ثابتة وتفاصيل واضحة تناسب إطلالتك اليومية أو كهدية مميزة.',
    material: 'قماش ناعم ودافئ مع شراشيب أنيقة',
    care: 'طباعة حرارية واضحة وثابتة لا تتلاشى',
  },
};

export const COLORS: Record<ProductId, Record<string, string>> = {
  hoodie: {
    أسود: '#111111',
    أبيض: '#f4f4f4',
  },
  mug: {
    أبيض: '#ffffff',
    أسود: '#111111',
    رمادي: '#9a9a9a',
  },
  scarf: {
    أحمر: '#b31217',
  },
};

export const REAL_PHOTOS: Record<string, string> = {
  'hoodie-black-front': '/products/hoodie-black-front.jpg',
  'hoodie-black-back': '/products/hoodie-black-back.jpg',
  'hoodie-white-front': '/products/hoodie-white-front.jpg',
  'hoodie-white-back': '/products/hoodie-white-back.jpg',
  'mug-white': '/products/mug-white.jpg',
  'mug-black': '/products/mug-black.jpg',
  'mug-gray': '/products/mug-gray.jpg',
  'scarf-red': '/assets/aistudio/image_8721fc48.png',
};

export const PHOTO_POS: Record<Placement, DesignPosition> = {
  front: { x: 0.49, y: 0.46, w: 0.25 },
  back: { x: 0.5, y: 0.56, w: 0.4 },
};

const COLOR_KEY_MAP: Record<string, string> = {
  أسود: 'black',
  أبيض: 'white',
  رمادي: 'gray',
  أحمر: 'red',
};

export function getDefaultColor(product: ProductId): string {
  return Object.keys(COLORS[product])[0];
}

export function getPhotoKey(
  product: ProductId,
  colorName: string | null,
  place: Placement,
): string {
  const c = COLOR_KEY_MAP[colorName || getDefaultColor(product)] || (product === 'scarf' ? 'red' : 'black');
  if (product === 'hoodie') {
    return `hoodie-${c}-${place === 'back' ? 'back' : 'front'}`;
  }
  if (product === 'scarf') {
    return `scarf-${c}`;
  }
  return `mug-${c}`;
}

export function getRealPhotoUrl(
  product: ProductId,
  colorName: string | null,
  place: Placement,
): string | null {
  return REAL_PHOTOS[getPhotoKey(product, colorName, place)] || null;
}

export function getDefaultPosition(
  product: ProductId,
  place: Placement,
  colorName: string | null = null,
  hasCustomPhoto = false,
): DesignPosition {
  const hasRealPhoto = !hasCustomPhoto && Boolean(getRealPhotoUrl(product, colorName, place));
  if (product === 'scarf') {
    return { x: 0.5, y: 0.42, w: 0.58 };
  }
  if (product === 'mug' && hasRealPhoto) {
    return { x: 0.44, y: 0.5, w: 0.3 };
  }
  if (product === 'hoodie' && hasRealPhoto) {
    return { ...PHOTO_POS[place === 'back' ? 'back' : 'front'] };
  }
  if (product === 'mug') {
    return { x: 0.425, y: 0.5, w: 0.38 };
  }
  return place === 'back' ? { x: 0.5, y: 0.36, w: 0.5 } : { x: 0.5, y: 0.36, w: 0.3 };
}

export const SIZE_RULES: Array<{ h: number; w: number; s: SizeCode }> = [
  { h: 167, w: 65, s: 'S' },
  { h: 178, w: 82, s: 'M' },
  { h: 999, w: 999, s: 'L' },
];

export const SIZE_LABELS: Record<SizeCode, string> = {
  S: 'صغير (S)',
  M: 'متوسط (M)',
  L: 'كبير (L)',
};
