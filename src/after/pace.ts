import { LITE } from './shared';

/* ---------- Tự hạ hiệu ứng khi máy đuối ----------
   Số nhân hay RAM không nói hết máy mạnh hay yếu, nên đo thẳng lúc đang cuộn: dưới khoảng 40 hình/giây kéo dài thì
   gắn class `is-lite` lên .ap, CSS từng cảnh dừng các chuyển động nền lặp mãi, hoa rơi thưa đi. Chỉ hạ, không nâng lại. */

const FRAMES = 40;
const SLOW_MS = 25;

export const pace = { lite: LITE };

export function watchPace(root: HTMLElement) {
  if (pace.lite) {
    root.classList.add('is-lite');
    return () => {};
  }
  let raf = 0;
  let last = 0;
  let sum = 0;
  let n = 0;
  let until = 0; // còn cuộn thì còn đo
  const off = () => {
    cancelAnimationFrame(raf);
    window.removeEventListener('scroll', onScroll);
  };
  const step = (now: number) => {
    const dt = now - last;
    last = now;
    if (dt < 250) {
      // lâu hơn thế là vừa đổi tab hay tải ảnh, không tính
      sum += dt;
      n++;
    }
    if (n >= FRAMES) {
      if (sum / n > SLOW_MS) {
        pace.lite = true;
        root.classList.add('is-lite');
        off();
        return;
      }
      sum = n = 0;
    }
    raf = now < until ? requestAnimationFrame(step) : 0;
  };
  const onScroll = () => {
    until = performance.now() + 200;
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(step);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  return off;
}
