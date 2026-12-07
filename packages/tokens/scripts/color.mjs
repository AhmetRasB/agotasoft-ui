// OKLCH → OKLab → linear sRGB → WCAG relative luminance. No dependencies.
// Source: Björn Ottosson, "A perceptual color space for image processing" (2020); WCAG 2.2 §1.4.3.

/** "oklch(0.58 0.17 260)" or "0.58 0.17 260" → { l, c, h, a } */
export function parseOklch(text) {
  const m = String(text).trim().match(/^(?:oklch\()?\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+)(%?))?\s*\)?$/);
  if (!m) throw new Error(`Not OKLCH: ${text}`);
  const l = m[2] ? Number(m[1]) / 100 : Number(m[1]);
  const a = m[5] === undefined ? 1 : m[6] ? Number(m[5]) / 100 : Number(m[5]);
  return { l, c: Number(m[3]), h: Number(m[4]), a };
}

/** OKLCH → linear sRGB [r, g, b] (unclamped) */
export function oklchToLinear({ l, c, h }) {
  const hr = (h * Math.PI) / 180;
  const A = c * Math.cos(hr);
  const B = c * Math.sin(hr);
  const l_ = l + 0.3963377774 * A + 0.2158037573 * B;
  const m_ = l - 0.1055613458 * A - 0.0638541728 * B;
  const s_ = l - 0.0894841775 * A - 1.291485548 * B;
  const L = l_ ** 3, M = m_ ** 3, S = s_ ** 3;
  return [
    4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
  ];
}

const EPS = 1e-4;
/** Whether the color is inside the sRGB gamut (with a small rounding tolerance) */
export function inGamut(color) {
  return oklchToLinear(color).every((v) => v >= -EPS && v <= 1 + EPS);
}

const clamp = (v) => Math.min(1, Math.max(0, v));

/** WCAG relative luminance (directly from linear sRGB) */
export function luminance(color) {
  const [r, g, b] = oklchToLinear(color).map(clamp);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio between two OKLCH colors */
export function contrast(fg, bg) {
  const a = luminance(fg), b = luminance(bg);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/** sRGB hex → OKLCH (tests and docs only; hex is banned in token files) */
export function hexToOklch(hex) {
  const n = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => {
    const v = parseInt(n.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  const L = Math.cbrt(0.4122214708 * r + 0.5363015620 * g + 0.0514459929 * b);
  const M = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const S = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const l = 0.2104542553 * L + 0.793617785 * M - 0.0040720468 * S;
  const A = 1.9779984951 * L - 2.428592205 * M + 0.4505937099 * S;
  const B = 0.0259040371 * L + 0.7827717662 * M - 0.808675766 * S;
  let h = (Math.atan2(B, A) * 180) / Math.PI;
  if (h < 0) h += 360;
  return { l, c: Math.hypot(A, B), h, a: 1 };
}
