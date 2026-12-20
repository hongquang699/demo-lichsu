import { useEffect, useState, type RefObject } from 'react';
import { prefersReducedMotion } from '../history/hooks';
import { COPIES } from './shared';

const STRIP_RATE = 0.7; // dải phim trượt ngang bằng 7/10 quãng cuộn trang

/** Kéo các dải phim trong `rootRef` theo vị trí cuộn trang và theo tay kéo ngang.
    Người xem tắt chuyển động thì phim chỉ chạy khi kéo tay. Trả về đã cuộn tới cuối trang hay chưa. */
export function useFilmScroll(rootRef: RefObject<HTMLDivElement>) {
  const [atEnd, setAtEnd] = useState(false);

  // Dải phim trượt theo vị trí cuộn, như được kéo ra khỏi cuộn. Dịch thẳng từng dải (không đặt biến CSS lên cả trang,
  // đỡ tính lại kiểu cho mọi phần tử mỗi khung hình) và lấy phần dư theo độ dài một dãy để phim không bao giờ hết ảnh.
  useEffect(() => {
    const rate = prefersReducedMotion() ? 0 : STRIP_RATE;
    const rolls = [...(rootRef.current?.querySelectorAll<HTMLElement>('.ap-film') ?? [])].map((el) => ({
      el,
      near: false, // dải ở gần màn hình mới phải trượt
      setW: 0, // độ dài một dãy ảnh
      mid: 0, // vị trí cuộn lúc dải nằm giữa màn hình: khi đó dải chiếu đúng những ảnh mở đầu của nó
      pulled: 0, // đã kéo tay thêm bao nhiêu px
      speed: 0, // thả tay thì phim trôi tiếp: px mỗi mili giây
      left: el.classList.contains('ap-film--left'),
      track: el.querySelector<HTMLElement>('.ap-film__track')!,
      reel: el.querySelector<HTMLElement>('.ap-film__reel--banh'),
    }));
    let reelR = 1;
    let endY = 0; // cuộn tới đây là gần hết trang
    const measure = () => {
      endY = document.documentElement.scrollHeight - window.innerHeight - 80;
      reelR = (rolls[0].reel?.offsetWidth ?? 2) / 2;
      for (const r of rolls) {
        r.setW = r.track.scrollWidth / COPIES;
        const box = r.el.getBoundingClientRect();
        r.mid = box.top + window.scrollY + box.height / 2 - window.innerHeight / 2;
      }
    };
    let raf = 0;
    let lastY = window.scrollY;
    let idle = 0;
    let last = 0;
    const update = (now: number) => {
      raf = 0;
      const dt = Math.max(0, Math.min(now - last, 50));
      last = now;
      const y = window.scrollY;
      // Cuộn nhanh hơn hẳn tự cuộn: tạm dừng cảnh nền cho tới khi ngớt
      if (Math.abs(y - lastY) > 4) {
        rootRef.current?.classList.add('is-busy');
        clearTimeout(idle);
        idle = window.setTimeout(() => rootRef.current?.classList.remove('is-busy'), 160);
      }
      lastY = y;
      setAtEnd(y >= endY);
      for (const r of rolls) {
        const { near, setW, mid, left, track, reel } = r;
        if (!near || !setW) continue;
        if (r.speed) {
          r.pulled += r.speed * dt;
          r.speed *= Math.exp(-dt / 320);
          if (Math.abs(r.speed) < 0.02) r.speed = 0;
          else onScroll();
        }
        // Cuộn phim bên trái che mất đầu dải nên đẩy phim ra thêm một đoạn bằng chỗ bị che
        const d = (y - mid) * rate + r.pulled + (left ? reelR * 1.45 : 0);
        const x = ((d % setW) + setW) % setW;
        track.style.transform = `translate3d(${left ? x - setW : -x}px, 0, 0)`;
        if (reel) reel.style.transform = `translateY(-50%) rotate(${(left ? d : -d) / reelR}rad)`;
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    // Đo lại khi trang đổi cỡ hoặc phông chữ tải xong; thanh địa chỉ điện thoại co giãn thì không tính
    const size = new ResizeObserver(() => {
      measure();
      onScroll();
    });
    size.observe(rootRef.current!);
    // Chỉ giữ dải phim trong bộ nhớ đồ hoạ khi sắp tới nơi; ảnh cũng tải trước lúc đó
    const watch = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          rolls.find((r) => r.el === e.target)!.near = e.isIntersecting;
          e.target.classList.toggle('is-near', e.isIntersecting);
          if (e.isIntersecting) e.target.querySelectorAll('img').forEach((img) => (img.loading = 'eager'));
        }
        onScroll();
      },
      { rootMargin: '60% 0px' },
    );
    rolls.forEach((r) => watch.observe(r.el));
    window.addEventListener('scroll', onScroll, { passive: true });
    // Kéo tay: vuốt dọc thì trình duyệt tự huỷ (pointercancel) để cuộn trang, xem touch-action trong film.css
    const drags = new AbortController();
    const { signal } = drags;
    for (const r of rolls) {
      let x: number | null = null; // ngón tay đang ở đâu, null là không giữ
      let t = 0;
      let v = 0;
      const down = (e: PointerEvent) => {
        if (e.button !== 0 || !e.isPrimary) return;
        r.el.setPointerCapture(e.pointerId);
        x = e.clientX;
        t = e.timeStamp;
        v = r.speed = 0;
      };
      const move = (e: PointerEvent) => {
        if (x === null || !e.isPrimary) return;
        const dx = (e.clientX - x) * (r.left ? 1 : -1);
        r.pulled += dx;
        v = dx / Math.max(1, e.timeStamp - t);
        x = e.clientX;
        t = e.timeStamp;
        onScroll();
      };
      const up = (e: PointerEvent) => {
        if (x === null || !e.isPrimary) return;
        x = null;
        // Dừng tay rồi mới thả thì phim đứng lại; tắt chuyển động thì không trôi
        if (rate && e.timeStamp - t < 80) r.speed = Math.max(-3, Math.min(3, v));
        last = performance.now();
        onScroll();
      };
      r.el.addEventListener('pointerdown', down, { signal });
      r.el.addEventListener('pointermove', move, { signal });
      r.el.addEventListener('pointerup', up, { signal });
      r.el.addEventListener('pointercancel', () => (x = null), { signal });
    }
    return () => {
      window.removeEventListener('scroll', onScroll);
      drags.abort();
      clearTimeout(idle);
      size.disconnect();
      watch.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [rootRef]);

  return atEnd;
}
