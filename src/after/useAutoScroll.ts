import { useEffect, useState } from 'react';

const AUTO_SPEED = 60; // px mỗi giây khi tự cuộn

export function useAutoScroll() {
  const [auto, setAuto] = useState(false);

  // Trang tự chạy như cuốn phim: mở ra một nhịp rồi bắt đầu cuộn (trừ khi người xem tắt chuyển động)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let t = 0;
    const off = () => {
      clearTimeout(t);
      window.removeEventListener('scroll', wait);
      window.removeEventListener('touchmove', wait);
    };
    // Người xem đang tự cuộn thì chờ ngớt tay rồi mới chạy, không huỷ hẳn
    const wait = () => {
      clearTimeout(t);
      t = window.setTimeout(() => {
        off();
        setAuto(true);
      }, 1500);
    };
    window.addEventListener('scroll', wait, { passive: true });
    window.addEventListener('touchmove', wait, { passive: true });
    wait();
    return off;
  }, []);

  // Tự cuộn chậm xuống; người đọc tự cuộn, bấm phím hoặc tới cuối trang thì dừng
  useEffect(() => {
    if (!auto) return;
    let raf = 0;
    let last = performance.now();
    let y = window.scrollY; // giữ phần lẻ của pixel, nếu không trang đứng yên ở tốc độ thấp
    const step = (now: number) => {
      // Trang lệch khỏi chỗ vừa đặt: người xem đang kéo thanh cuộn, nhường cho họ
      if (Math.abs(window.scrollY - y) > 2) {
        setAuto(false);
        return;
      }
      y += (Math.min(now - last, 100) / 1000) * AUTO_SPEED; // quay lại tab thì không nhảy bù một đoạn dài
      last = now;
      window.scrollTo(0, y);
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) setAuto(false);
      else raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    // Chạm/phím trên một nút để chính nút đó xử lý, không thì sự kiện này dừng rồi click lại bật
    const stop = (e: Event) => {
      if (!(e.target instanceof Element && e.target.closest('button'))) setAuto(false);
    };
    window.addEventListener('wheel', stop, { passive: true });
    window.addEventListener('touchstart', stop, { passive: true });
    window.addEventListener('keydown', stop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('wheel', stop);
      window.removeEventListener('touchstart', stop);
      window.removeEventListener('keydown', stop);
    };
  }, [auto]);

  return [auto, setAuto] as const;
}
