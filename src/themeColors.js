// Тёмная тема: цвета пересчитываются по роли (фон, текст, рамка), чтобы светлое не стало «светлое на светлом».
let darkOn = false;
export function setDarkMode(value) { darkOn = Boolean(value); }
export function isDarkMode() { return darkOn; }

const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));

function parseColor(text) {
  const t = String(text).trim().toLowerCase();
  let m = t.match(/^#([0-9a-f]{3})$/);
  if (m) return { r: parseInt(m[1][0] + m[1][0], 16), g: parseInt(m[1][1] + m[1][1], 16), b: parseInt(m[1][2] + m[1][2], 16), a: 1 };
  m = t.match(/^#([0-9a-f]{6})([0-9a-f]{2})?$/);
  if (m) return { r: parseInt(m[1].slice(0, 2), 16), g: parseInt(m[1].slice(2, 4), 16), b: parseInt(m[1].slice(4, 6), 16), a: m[2] ? parseInt(m[2], 16) / 255 : 1 };
  m = t.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)$/);
  if (m) return { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : m[4].endsWith("%") ? parseFloat(m[4]) / 100 : +m[4] };
  return null;
}

function toHsl({ r, g, b }) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h /= 6;
  }
  return { h, s, l };
}

function fromHsl({ h, s, l }, a = 1) {
  const f = (n) => {
    const k = (n + h * 12) % 12;
    const amp = s * Math.min(l, 1 - l);
    return Math.round(255 * (l - amp * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
  };
  const r = f(0);
  const g = f(8);
  const b = f(4);
  return a < 1 ? `rgba(${r},${g},${b},${+a.toFixed(3)})` : `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

// фон: светлые поверхности темнеют, яркие акценты и тёмные фоны остаются
export function darkBackground(text) {
  const c = parseColor(text);
  if (!c) return text;
  const { h, s, l } = toHsl(c);
  // полупрозрачная белая «плёнка» на тёмных плашках (героя, кнопок) уже подходит для тёмной темы
  if (c.a < 0.5 && l >= 0.86) return text;
  let next = null;
  if (l >= 0.86) next = { h: s < 0.06 ? 0.62 : h, s: s < 0.06 ? 0.2 : s * 0.5, l: 0.065 + (l - 0.86) * 0.6 };
  else if (l >= 0.62 && s < 0.25) next = { h, s, l: 0.3 };
  return next ? fromHsl(next, c.a) : text;
}

// текст: тёмный становится светлым, акценты светлеют, светлый остаётся
export function darkText(text) {
  const c = parseColor(text);
  if (!c) return text;
  const { h, s, l } = toHsl(c);
  if (l >= 0.62) return text;
  if (s < 0.3) return fromHsl({ h, s, l: clamp(0.93 - l * 0.45, 0.6, 0.9) }, c.a);
  if (l < 0.3) return fromHsl({ h, s: s * 0.7, l: 0.8 }, c.a);
  return fromHsl({ h, s, l: clamp(l + 0.32, 0.62, 0.82) }, c.a);
}

export function darkBorder(text) {
  const c = parseColor(text);
  if (!c) return text;
  const { h, s, l } = toHsl(c);
  if (l >= 0.78) return fromHsl({ h: s < 0.06 ? 0.62 : h, s: s < 0.06 ? 0.15 : s * 0.4, l: 0.2 }, c.a);
  return text;
}

const COLOR_TOKEN = /#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)/g;
const mapTokens = (value, fn) => String(value).replace(COLOR_TOKEN, (token) => fn(token));

// яркий акцентный фон (кнопки, цветные плашки): текст на нём не трогаем
function brightAccent(value) {
  const first = String(value).match(COLOR_TOKEN);
  if (!first) return false;
  const c = parseColor(first[0]);
  if (!c || c.a < 0.5) return false;
  const { s, l } = toHsl(c);
  return l >= 0.45 && l < 0.86 && s >= 0.3;
}

const TEXT_PROPS = new Set(["color", "fill", "stroke", "caretColor"]);
const BG_PROPS = new Set(["background", "backgroundColor", "backgroundImage"]);
const BORDER_PROPS = new Set(["border", "borderTop", "borderBottom", "borderLeft", "borderRight", "borderColor", "outline"]);

// свойства CSS (kebab-case) → camelCase
const camel = (name) => name.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());

// mapDeclarations: объект {свойство: значение} → объект с тёмными значениями (только изменившиеся)
export function mapDeclarations(decls) {
  const out = {};
  const bgValue = decls.background ?? decls.backgroundColor ?? decls.backgroundImage;
  const keepText = bgValue !== undefined && brightAccent(bgValue);
  Object.entries(decls).forEach(([prop, value]) => {
    if (typeof value !== "string") return;
    let next = value;
    if (BG_PROPS.has(prop)) next = mapTokens(value, darkBackground);
    else if (BORDER_PROPS.has(prop)) next = mapTokens(value, darkBorder);
    else if (TEXT_PROPS.has(prop) && !keepText) next = mapTokens(value, darkText);
    if (next !== value) out[prop] = next;
  });
  return out;
}

export function mapStyle(style) {
  const changed = mapDeclarations(style);
  return Object.keys(changed).length ? { ...style, ...changed } : style;
}

export { camel };
