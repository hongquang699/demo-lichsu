/** Đường dẫn ảnh trong public/after. */
export const art = (name: string) => `/after/${name}`;

/** Máy yếu (điện thoại, ít nhân, ít RAM) hoặc người xem tắt chuyển động: cuộn phim để vuốt tay, không có hoa rơi,
    giấy lật phẳng. */
const nav = navigator as Navigator & { deviceMemory?: number };
export const LITE =
  matchMedia('(pointer: coarse)').matches ||
  matchMedia('(prefers-reduced-motion: reduce)').matches ||
  (navigator.hardwareConcurrency || 8) <= 4 ||
  (nav.deviceMemory ?? 8) <= 4;

/** Số dãy ảnh trong mỗi cuộn phim: một dãy dài hơn bề ngang màn hình nên hai dãy là phủ kín; vuốt tay thì một dãy là đủ. */
export const COPIES = LITE ? 1 : 2;
