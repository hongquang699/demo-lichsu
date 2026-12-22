/** Ảnh trang trí, nằm trong db/after-phan.db. CSS ghi thẳng đường dẫn này. */
export const art = (name: string) => `/after/${name}`;

/** Máy yếu (điện thoại, ít nhân, ít RAM) hoặc người xem tắt chuyển động: bớt hoa rơi, bớt chuyển động nền. */
const nav = navigator as Navigator & { deviceMemory?: number };
export const LITE =
  matchMedia('(pointer: coarse)').matches ||
  matchMedia('(prefers-reduced-motion: reduce)').matches ||
  (navigator.hardwareConcurrency || 8) <= 4 ||
  (nav.deviceMemory ?? 8) <= 4;

export const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
