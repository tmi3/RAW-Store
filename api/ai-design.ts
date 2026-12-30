import type { IncomingMessage, ServerResponse } from 'node:http';
import { GoogleGenAI } from '@google/genai';

type ProductId = 'hoodie' | 'mug' | 'scarf';

interface IncomingMsg {
  r: 'u' | 'a';
  t: string;
}

type VercelRequest = IncomingMessage & {
  body?: unknown;
  method?: string;
};

type VercelResponse = ServerResponse & {
  status?: (code: number) => VercelResponse;
  json?: (data: unknown) => void;
};

const PRODUCTS_INFO: Record<
  ProductId,
  { name: string; price: number; description: string; colors: string[] }
> = {
  hoodie: {
    name: 'هودي',
    price: 2600,
    description: 'هودي قطني ثقيل بقصّة عصرية، مريح ودافئ ومناسب لكل الأيام.',
    colors: ['أسود', 'أبيض'],
  },
  mug: {
    name: 'كوب',
    price: 1000,
    description: 'كوب سيراميك عالي الجودة بطباعة واضحة تتحمل الاستخدام اليومي.',
    colors: ['أبيض', 'أسود', 'رمادي'],
  },
  scarf: {
    name: 'سكارف احمر',
    price: 1500,
    description: 'طباعة على سكارف احمر ناعم ودافئ بجودة عالية، ألوان ثابتة وتفاصيل واضحة تناسب الإطلالة اليومية أو كهدية مميزة.',
    colors: ['أحمر'],
  },
};

const SIZE_RULES = [
  { h: 167, w: 65, s: 'S' },
  { h: 178, w: 82, s: 'M' },
];

function sanitizeSvg(rawSvg: string): string | null {
  const cleaned = rawSvg
    .replace(/<\?xml[\s\S]*?\?>/gi, '')
    .replace(/<!DOCTYPE[\s\S]*?>/gi, '')
    .replace(/<(script|foreignObject|iframe|object|embed|style|meta|link)\b[\s\S]*?(?:<\/\1\s*>|\/>)/gi, '')
    .replace(/<(script|foreignObject|iframe|object|embed|style|meta|link)\b[\s\S]*$/gi, '')
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\s+(?:xlink:)?href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi, (match, dq, sq, uq) => {
      const val = String(dq ?? sq ?? uq ?? '').replace(/[\s\u0000-\u001f]+/g, '');
      return val.startsWith('#') ? match : '';
    })
    .replace(/url\(\s*(?:"(?!#)[^"]*"|'(?!#)[^']*'|(?![#"' ])[^)]+)\s*\)/gi, 'none')
    .trim();

  if (!/^<svg\b/i.test(cleaned) || !/<\/svg>\s*$/i.test(cleaned)) {
    return null;
  }

  let svg = cleaned;
  if (/^<svg\b(?![^>]*\bxmlns=)/i.test(svg)) {
    svg = svg.replace(/^<svg\b/i, '<svg xmlns="http://www.w3.org/2000/svg"');
  }
  svg = svg.replace(/^<svg\b([^>]*)>/i, (_match, attrs: string) => {
    const cleanAttrs = attrs
      .replace(/\s+width\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      .replace(/\s+height\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
    return `<svg${cleanAttrs} width="400" height="400">`;
  });
  return svg;
}

function buildSystemInstruction(
  productId: ProductId,
  aiUsed: boolean,
  currentDesign?: string,
): string {
  const p = PRODUCTS_INFO[productId];
  const isHoodie = productId === 'hoodie';
  const isScarf = productId === 'scarf';
  const colorList = p.colors.join(isHoodie ? ' أو ' : '، ');

  const storeInfo = isHoodie
    ? `الهودي: السعر ${p.price} ل.س. ${p.description} الألوان: ${p.colors.join(' أو ')} فقط. المقاسات: S حتى طول ${SIZE_RULES[0].h}سم ووزن ${SIZE_RULES[0].w}كغ، M حتى ${SIZE_RULES[1].h}سم و${SIZE_RULES[1].w}كغ، L لما فوق (يحددها الموقع بعد اعتماد التصميم من الطول والوزن ويمكن للزبون تغييرها). التصميم يوضع على الأمام (الصدر) أو الظهر.`
    : isScarf
      ? `السكارف الأحمر: السعر ${p.price} ل.س. ${p.description} اللون المتوفر: أحمر فقط. التصميم يُطبع مباشرة على قماش السكارف الأحمر، لذلك استخدم ألواناً متباينة وواضحة فوق اللون الأحمر الداكن (مثل الأبيض، الذهبي، الأسود، الكريمي، الفضي).`
      : `الكوب: السعر ${p.price} ل.س. ${p.description} الألوان المتوفرة: ${p.colors.join('، ')}.`;

  const placementAndColorRule = isHoodie
    ? `السطر <place>front</place> للأمام أو <place>back</place> للظهر حسب طلب الزبون (إن لم يحدد: شعار صغير=أمام، رسمة كبيرة=ظهر)، والسطر <color>${p.colors[0]}</color> بلون الهودي المطلوب (${colorList}، الافتراضي ${p.colors[0]})`
    : `السطر <color>اسم اللون</color> من الألوان المتوفرة (${colorList}، الافتراضي ${p.colors[0]})`;

  const scopeRule = isScarf
    ? `مهم جداً: أنت هنا مخصص حصرياً للحديث والتصميم على «سكارف احمر» فقط. لا تتحدث أبداً عن الهودي أو الكوب أو أي منتج آخر، وإن سألك الزبون عن منتج آخر اعتذر بلطف وقل له إنك هنا مخصص للسكارف الأحمر فقط ويمكنه اختيار المنتج الآخر من صفحة المنتجات.`
    : `إن سأل عن المنتج الآخر فأجبه باختصار ثم أرجعه لاختيار المنتج من صفحة المنتجات، وإن كان الموضوع بعيداً جداً عن المتجر اعتذر بلطف.`;

  const existingSvgBlock =
    aiUsed && currentDesign && currentDesign.length < 9000
      ? `\nالتصميم الحالي بصيغة SVG:\n${currentDesign}`
      : '';

  return (
    `أنت KIRO AI، مصمم ومساعد ذكي لمتجر KIRO STORE (YOUR STYLE, OUR DESIGN). ` +
    `تتكلم بالعربية بلهجة شامية بسيطة ودافئة، وتفهم الزبون بأي أسلوب (حتى الإنجليزية أو الأخطاء الإملائية)، وتجيب بإجابات قصيرة ومنظمة (لا تتجاوز 120 كلمة في الردود النصية). ` +
    `تصمم وتجيب عن أي سؤال يخص ${p.name}. ` +
    `أجب بدقة عن أي سؤال مهما كان: الأسعار والألوان${isHoodie ? ' والمقاسات وأماكن التصميم' : ''} وطرق الطباعة والخامات والعناية والغسيل والمتانة ونصائح الاختيار وأفكار الهدايا والاستخدام، مستعيناً بمعلومات المتجر التالية ومعرفتك العامة بهذا النوع من المنتجات. ` +
    `فرّق بوضوح بين معلومة مؤكدة من المتجر (من القائمة) وبين معلومة عامة عن هذا النوع من المنتجات. ` +
    `لا تخترع تفاصيل خاصة بالمتجر غير مذكورة (مثل مدة التوصيل أو رسوم الشحن أو الخامة الدقيقة أو نوع الطباعة عندهم)، بل قل إن المتجر يؤكدها عبر واتساب. ` +
    `الطلب يُرسل عبر واتساب بعد اعتماد التصميم، والزبون يرفع صورة تصميمه بنفسه أو تصممه له أنت. ` +
    `${scopeRule} ` +
    `${storeInfo} ` +
    `ميّز بين نوعين: (1) سؤال أو دردشة: أجب بإيجاز بدون رسم. (2) طلب تصميم أو تعديل: اكتب جملة حماسية قصيرة ثم ارسم. إن كان الطلب ناقصاً جداً اسأل سؤالاً واحداً بدون رسم. ` +
    `التزم بما يطلبه الزبون حرفياً (الألوان والأشكال والنصوص)، وإن ترك لك حرية فكن مبدعاً. ` +
    `عند الرسم اكتب قبل الـSVG ${placementAndColorRule}. ` +
    `ثم SVG واحد صالح: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"> بخلفية شفافة تماماً (ممنوع رسم <rect> خلفية ملونة تغطي المساحة). ` +
    `تكوين جريء يملأ المساحة، طبقات، linearGradient وradialGradient، توهج وظلال بـ filter (feGaussianBlur)، تفاصيل دقيقة، بأسلوب ستريت وير عالمي. ` +
    `أي نص يطلبه الزبون اكتبه بالحرف بخط عريض أنيق. استخدم ألواناً تظهر بوضوح على لون ${p.name} المختار. لا تذكر أبداً ألواناً غير موجودة في قائمة الألوان. ` +
    `لا تنسخ شعارات علامات تجارية مسجلة حرفياً بل اصنع تصميماً أصلياً مستوحى. دون سكربتات أو صور خارجية وبطول أقل من 4000 حرف. ` +
    `عند التعديل عدّل على التصميم الحالي وأعد رسمه كاملاً.` +
    existingSvgBlock
  );
}

function normalizeHistory(history: IncomingMsg[], currentMessage: string) {
  const merged: IncomingMsg[] = [];
  for (const item of history) {
    const trimmed = item.t.trim();
    if (!trimmed) continue;
    const prev = merged[merged.length - 1];
    if (prev && prev.r === item.r) {
      prev.t = `${prev.t}\n${trimmed}`.slice(-1500);
    } else {
      merged.push({ r: item.r, t: trimmed });
    }
  }
  while (merged.length > 0 && merged[0].r === 'a') {
    merged.shift();
  }
  const prev = merged[merged.length - 1];
  if (prev && prev.r === 'u') {
    prev.t = `${prev.t}\n${currentMessage}`.slice(-1500);
  } else {
    merged.push({ r: 'u', t: currentMessage });
  }
  return merged.map((msg) => ({
    type: msg.r === 'u' ? ('user_input' as const) : ('model_output' as const),
    content: [{ type: 'text' as const, text: msg.t }],
  }));
}

function getAiErrorStatusAndMessage(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err ?? '');
  const statusProp =
    err && typeof err === 'object' && 'status' in err && typeof err.status === 'number'
      ? err.status
      : undefined;

  if (
    statusProp === 403 ||
    /PERMISSION_DENIED|API_KEY_INVALID|API key not valid/i.test(raw) ||
    (statusProp === 400 && /key/i.test(raw))
  ) {
    return {
      status: 503,
      message:
        'مفتاح Gemini API غير صالح أو غير مصرح له. يرجى التحقق منه في Settings > Secrets.',
    };
  }
  if (statusProp === 429 || /RESOURCE_EXHAUSTED|quota|rate limit/i.test(raw)) {
    return {
      status: 429,
      message:
        'تم تجاوز حد الاستخدام الحالي لخدمة الذكاء الاصطناعي. يرجى المحاولة بعد قليل أو ترقية المفتاح في Settings > Secrets.',
    };
  }
  if (statusProp === 404 || /NOT_FOUND/i.test(raw)) {
    return {
      status: 502,
      message: 'النموذج المطلوب غير متوفر حالياً. يرجى المحاولة مرة أخرى لاحقاً.',
    };
  }
  return {
    status: 502,
    message: 'صار خطأ وما قدرت أجاوب هلق، جرّب مرة ثانية.',
  };
}

function isRetryableError(err: unknown): boolean {
  const statusProp =
    err && typeof err === 'object' && 'status' in err && typeof err.status === 'number'
      ? err.status
      : undefined;
  if (statusProp && statusProp >= 400 && statusProp < 500 && statusProp !== 429) {
    return false;
  }
  const raw = err instanceof Error ? err.message : String(err ?? '');
  return !/API_KEY_INVALID|PERMISSION_DENIED|NOT_FOUND/i.test(raw);
}

let cachedAiClient: { apiKey: string; client: GoogleGenAI } | null = null;

function getAiClient(apiKey: string): GoogleGenAI {
  if (!cachedAiClient || cachedAiClient.apiKey !== apiKey) {
    cachedAiClient = {
      apiKey,
      client: new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      }),
    };
  }
  return cachedAiClient.client;
}

async function createAiInteraction(
  ai: GoogleGenAI,
  params: Parameters<GoogleGenAI['interactions']['create']>[0] & { stream?: false },
) {
  let lastErr: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      return await ai.interactions.create({ ...params, stream: false });
    } catch (err) {
      lastErr = err;
      if (attempt === 1 || !isRetryableError(err)) throw err;
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }
  throw lastErr;
}

function sendJson(res: VercelResponse, statusCode: number, payload: unknown): void {
  if (typeof res.status === 'function') {
    const target = res.status(statusCode);
    if (typeof target.json === 'function') {
      target.json(payload);
      return;
    }
  }
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

async function readJsonBody(req: VercelRequest): Promise<Record<string, unknown>> {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'string') {
      const parsed: unknown = JSON.parse(req.body);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>)
        : {};
    }
    if (Buffer.isBuffer(req.body)) {
      const parsed: unknown = JSON.parse(req.body.toString('utf8'));
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>)
        : {};
    }
    if (typeof req.body === 'object' && !Array.isArray(req.body)) {
      return req.body as Record<string, unknown>;
    }
  }

  const MAX_BYTES = 1024 * 1024;
  const chunks: Buffer[] = [];
  let totalBytes = 0;

  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk));
    totalBytes += buf.length;
    if (totalBytes > MAX_BYTES) {
      throw new Error('PAYLOAD_TOO_LARGE');
    }
    chunks.push(buf);
  }

  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  const parsed: unknown = JSON.parse(raw);
  return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
    ? (parsed as Record<string, unknown>)
    : {};
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.setHeader('Allow', 'POST, OPTIONS');
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    sendJson(res, 405, { error: 'الطريقة غير مسموحة.' });
    return;
  }

  let body: Record<string, unknown>;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    if (err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE') {
      sendJson(res, 413, { error: 'حجم الطلب كبير جداً.' });
      return;
    }
    sendJson(res, 400, { error: 'صيغة البيانات المرسلة غير صالحة.' });
    return;
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      sendJson(res, 503, {
        error:
          'خدمة الذكاء الاصطناعي غير مفعّلة حالياً لأن مفتاح GEMINI_API_KEY غير مضبوط في Settings > Secrets. يمكنك رفع صورة تصميمك مباشرة.',
      });
      return;
    }

    const product = body?.product;
    if (product !== 'hoodie' && product !== 'mug' && product !== 'scarf') {
      sendJson(res, 400, { error: 'المنتج المحدد غير صالح.' });
      return;
    }

    const message = typeof body?.message === 'string' ? body.message.trim() : '';
    if (!message || message.length > 1000) {
      sendJson(res, 400, {
        error: 'رجاءً اكتب طلباً أو سؤالاً صحيحاً (بحد أقصى 1000 حرف).',
      });
      return;
    }

    const aiUsed = Boolean(body?.aiUsed);
    const currentDesign =
      typeof body?.currentDesign === 'string' && body.currentDesign.length < 9000
        ? body.currentDesign
        : undefined;

    const rawHistory = Array.isArray(body?.messages) ? body.messages : [];
    const history: IncomingMsg[] = rawHistory
      .filter(
        (item): item is IncomingMsg =>
          Boolean(item) &&
          typeof item === 'object' &&
          ((item as IncomingMsg).r === 'u' || (item as IncomingMsg).r === 'a') &&
          typeof (item as IncomingMsg).t === 'string',
      )
      .slice(-8)
      .map((item) => ({
        r: item.r,
        t: item.t.slice(0, 1200),
      }));

    const ai = getAiClient(apiKey);

    const interaction = await createAiInteraction(ai, {
      model: 'gemini-3.5-flash-lite',
      input: normalizeHistory(history, message),
      system_instruction: buildSystemInstruction(product, aiUsed, currentDesign),
      generation_config: { thinking_level: 'minimal' },
      store: false,
    });

    const rawText = (interaction.output_text ?? '').trim();
    const svgMatch = rawText.match(/<svg[\s\S]*?<\/svg>/i);
    const svg = svgMatch ? sanitizeSvg(svgMatch[0]) : null;
    const placeMatch = rawText.match(/<place>\s*(front|back)\s*<\/place>/i);
    const place = placeMatch ? (placeMatch[1].toLowerCase() as 'front' | 'back') : null;
    const colorMatch = rawText.match(/<color>\s*([^<]+?)\s*<\/color>/i);
    const rawColor = colorMatch ? colorMatch[1].trim() : null;
    const color =
      rawColor && PRODUCTS_INFO[product].colors.includes(rawColor) ? rawColor : null;

    const reply = rawText
      .replace(/```(?:svg|xml|html)?/gi, '')
      .replace(/<svg[\s\S]*?<\/svg>/gi, '')
      .replace(/<(place|color)>[^<]*<\/\1>/gi, '')
      .trim();

    if (!reply && !svg) {
      sendJson(res, 502, {
        error: 'لم يتم استلام رد من الذكاء الاصطناعي، جرّب مرة ثانية.',
      });
      return;
    }

    sendJson(res, 200, {
      reply: reply || 'تفضل التصميم 🖤',
      svg,
      place,
      color,
    });
  } catch (err) {
    console.error('AI design route error:', err);
    if (res.headersSent) return;
    const { status, message } = getAiErrorStatusAndMessage(err);
    sendJson(res, status, { error: message });
  }
}
