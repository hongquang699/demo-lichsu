import { useEffect, useState } from 'react';
import { prefersReducedMotion } from '../history/hooks';

const AUTO_SPEED = 90; // px mỗi giây khi tự cuộn

/** Trang tự chạy như cuốn phim: mở ra một nhịp rồi tự cuộn chậm xuống. Người xem lăn chuột, chạm, bấm phím
    hay cầm vào một thứ trên trang thì dừng, để họ chơi; nút ở góc phải (`data-auto`) cho chạy tiếp. */
export function useAutoScroll() {
  const [auto, setAuto] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    let t = 0;
    const off = () => {
      clearTimeout(t);
      window.removeEventListener('scroll', wait);
      window.removeEventListener('touchmove', wait);
      window.removeEventListener('pointerdown', off);
      window.removeEventListener('keydown', off);
    };
    // Người xem đang tự cuộn thì chờ ngớt tay rồi mới chạy; đã bấm vào thứ gì thì thôi hẳn
    const wait = () => {
      clearTimeout(t);
      t = window.setTimeout(() => {
        off();
        setAuto(true);
      }, 3500);
    };
    window.addEventListener('scroll', wait, { passive: true });
    window.addEventListener('touchmove', wait, { passive: true });
    window.addEventListener('pointerdown', off);
    window.addEventListener('keydown', off);
    wait();
    return off;
  }, []);

  useEffect(() => {
    if (!auto) return;
    let raf = 0;
    let last = performance.now();
    let y = window.scrollY; // giữ phần lẻ của pixel, nếu không trang đứng yên ở tốc độ thấp
    const step = (now: number) => {
      // Trang lệch khỏi chỗ vừa đặt: người xem đang kéo thanh cuộn, nhường cho họ
      if (Math.abs(window.scrollY - y) > 2) return setAuto(false);
      y += (Math.min(now - last, 100) / 1000) * AUTO_SPEED; // quay lại tab thì không nhảy bù một đoạn dài
      last = now;
      window.scrollTo(0, y);
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) setAuto(false);
      else raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    // Bấm đúng nút tự cuộn thì để nút đó xử lý, không thì vừa dừng ở đây click lại bật lên
    const stop = (e: Event) => {
      if (!(e.target instanceof Element && e.target.closest('[data-auto]'))) setAuto(false);
    };
    const events = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;
    for (const n of events) window.addEventListener(n, stop, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      for (const n of events) window.removeEventListener(n, stop);
    };
  }, [auto]);

  return [auto, setAuto] as const;
}
