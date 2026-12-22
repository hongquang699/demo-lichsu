/** Ảnh trang trí, nằm trên Vercel Blob (kho after-phan-db, thư mục after). CSS ghi thẳng link này. */
export const art = (name: string) => `https://02hy9hamro1ff2un.public.blob.vercel-storage.com/after/${name}`;

/** Máy yếu (điện thoại, ít nhân, ít RAM) hoặc người xem tắt chuyển động: không có hoa rơi, giấy lật phẳng. */
const nav = navigator as Navigator & { deviceMemory?: number };
export const LITE =
  matchMedia('(pointer: coarse)').matches ||
  matchMedia('(prefers-reduced-motion: reduce)').matches ||
  (navigator.hardwareConcurrency || 8) <= 4 ||
  (nav.deviceMemory ?? 8) <= 4;

/** Số dãy ảnh trong mỗi cuộn phim: một dãy dài hơn bề ngang màn hình nên hai dãy là phủ kín. */
export const COPIES = 2;
