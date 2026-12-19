import { useEffect, useState, type RefObject } from 'react';
import { COPIES, LITE } from './shared';

const STRIP_RATE = 0.7; // dải phim trượt ngang bằng 7/10 quãng cuộn trang

/** Kéo các dải phim trong `rootRef` theo vị trí cuộn trang. Trả về đã cuộn tới cuối trang hay chưa. */
export function useFilmScroll(rootRef: RefObject<HTMLDivElement>) {
  const [atEnd, setAtEnd] = useState(false);

  // Dải phim trượt theo vị trí cuộn, như được kéo ra khỏi cuộn. Dịch thẳng từng dải (không đặt biến CSS lên cả trang,
  // đỡ tính lại kiểu cho mọi phần tử mỗi khung hình) và lấy phần dư theo độ dài một dãy để phim không bao giờ hết ảnh.
  useEffect(() => {
    const rolls = [...(rootRef.current?.querySelectorAll<HTMLElement>('.ap-film') ?? [])].map((el) => ({
      el,
      near: false, // dải ở gần màn hình mới phải trượt
      mid: 0, // vị trí cuộn lúc dải nằm giữa màn hình: khi đó dải chiếu đúng những ảnh mở đầu của nó
      left: el.classList.contains('ap-film--left'),
      track: el.querySelector<HTMLElement>('.ap-film__track')!,
      reel: el.querySelector<HTMLElement>('.ap-film__reel--banh'),
    }));
    let setW = 0;
    let reelR = 1;
    const measure = () => {
      setW = rolls[0].track.scrollWidth / COPIES;
      reelR = (rolls[0].reel?.offsetWidth ?? 2) / 2;
      for (const r of rolls) {
        const box = r.el.getBoundingClientRect();
        r.mid = box.top + window.scrollY + box.height / 2 - window.innerHeight / 2;
      }
    };
    let raf = 0;
    let lastY = window.scrollY;
    let idle = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      // Cuộn nhanh hơn hẳn tự cuộn: tạm dừng cảnh nền cho tới khi ngớt
      if (Math.abs(y - lastY) > 4) {
        rootRef.current?.classList.add('is-busy');
        clearTimeout(idle);
        idle = window.setTimeout(() => rootRef.current?.classList.remove('is-busy'), 160);
      }
      lastY = y;
      setAtEnd(window.innerHeight + y >= document.documentElement.scrollHeight - 80);
      if (LITE || !setW) return;
      for (const { near, mid, left, track, reel } of rolls) {
        if (!near) continue;
        // Cuộn phim bên trái che mất đầu dải nên đẩy phim ra thêm một đoạn bằng chỗ bị che
        const d = (y - mid) * STRIP_RATE + (left ? reelR * 1.45 : 0);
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
    return () => {
      window.removeEventListener('scroll', onScroll);
      clearTimeout(idle);
      size.disconnect();
      watch.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [rootRef]);

  return atEnd;
}
