import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../history/hooks';
import { clamp } from './shared';

/* Một vòng đo chung cho cả trang: mỗi khung hình đọc vị trí mọi phần tử trước rồi mới ghi, trình duyệt khỏi dàn trang lại nhiều lần. */
interface Entry {
  el: HTMLElement;
  pin: boolean;
  near: boolean;
  last: number;
  write: (p: number) => void;
}
const entries = new Set<Entry>();
let raf = 0;

const flush = () => {
  raf = 0;
  const vh = window.innerHeight;
  const jobs: [Entry, number][] = [];
  for (const e of entries) {
    if (!e.near) continue;
    const r = e.el.getBoundingClientRect();
    const p = clamp(e.pin ? -r.top / Math.max(1, r.height - vh) : (vh - r.top) / (vh + r.height));
    if (Math.abs(p - e.last) > 0.0002) jobs.push([e, p]);
  }
  for (const [e, p] of jobs) {
    e.last = p;
    e.write(p);
  }
};
const ask = () => {
  raf ||= requestAnimationFrame(flush);
};

/** Tiến độ cuộn 0 → 1 của một phần tử, ghi vào biến CSS `--p` của chính nó và gọi `onProgress`.
    CSS không dùng `--p` thì đặt `css` là false: ghi biến lên phần tử nào là trình duyệt tính lại kiểu cho mọi con cháu của nó.
    `pin`: từ lúc mép trên chạm đỉnh màn hình tới lúc mép dưới chạm đáy (dùng cho cảnh dính `position: sticky`).
    `pass`: từ lúc ló lên ở đáy màn hình tới lúc khuất hẳn ở đỉnh.
    Người xem tắt chuyển động: `pin` luôn là 1 (cảnh đã diễn xong), `pass` luôn là 0.5. */
export function useScrollProgress<T extends HTMLElement>(
  mode: 'pin' | 'pass',
  onProgress?: (p: number, el: T) => void,
  css = true,
) {
  const ref = useRef<T>(null);
  const cb = useRef(onProgress);
  cb.current = onProgress;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const write = (p: number) => {
      if (css) el.style.setProperty('--p', p.toFixed(4));
      cb.current?.(p, el);
    };
    if (prefersReducedMotion()) {
      write(mode === 'pin' ? 1 : 0.5);
      return;
    }
    const entry: Entry = { el, pin: mode === 'pin', near: true, last: -1, write };
    entries.add(entry);
    const io = new IntersectionObserver(
      ([e]) => {
        // Vừa ra khỏi tầm nhìn thì ghi nốt một lần, kẻo cuộn nhanh là cảnh kẹt giữa chừng
        entry.near = true;
        flush();
        entry.near = e.isIntersecting;
      },
      { rootMargin: '25% 0px' },
    );
    io.observe(el);
    if (entries.size === 1) {
      window.addEventListener('scroll', ask, { passive: true });
      window.addEventListener('resize', ask);
    }
    ask();
    return () => {
      io.disconnect();
      entries.delete(entry);
      if (!entries.size) {
        window.removeEventListener('scroll', ask);
        window.removeEventListener('resize', ask);
      }
    };
  }, [mode, css]);

  return ref;
}
