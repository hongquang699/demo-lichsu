import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import { prefersReducedMotion, useInView, useMediaQuery } from '../history/hooks';
import { type Page } from './content';
import { LITE } from './shared';

const SEGS = LITE ? 1 : 12; // số dải dọc ghép thành tờ giấy: càng nhiều tờ giấy càng cong mượt
const CURL = 0.5; // mép ngoài đi trước gáy bao nhiêu: 0 là tấm bìa phẳng
const TURN_MS = 1150;
const COVER_MS = 1700;

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const ease = (t: number) => 0.5 - Math.cos(Math.PI * t) / 2;

/** Lật sách: vẽ tờ giấy đang lật, nút bấm và kéo mép giấy. `at` là số tờ đã lật, `turn` là tờ đang lật. */
export function useBookTurn(pages: Page[]) {
  const last = pages.length;
  const single = useMediaQuery('(max-width: 760px)');
  const [at, setAt] = useState(() => (prefersReducedMotion() ? 1 : 0));
  const [turn, setTurn] = useState<number | null>(null); // đang lật tờ thứ mấy
  const [viewRef, seen] = useInView<HTMLDivElement>(0.5);
  const [segs, setSegs] = useState(SEGS);
  const bookRef = useRef<HTMLDivElement>(null);
  const p = useRef(0); // tờ đang lật được bao nhiêu phần: 0 nằm bên phải, 1 nằm bên trái
  const raf = useRef(0);
  const drag = useRef<{ b: number; x: number; p: number; moved: boolean } | null>(null);

  /** Vẽ tờ giấy ở vị trí `p`: góc từng dải, sáng tối trên mặt giấy và bóng đổ xuống hai trang bên dưới. */
  const paint = useCallback(() => {
    const book = bookRef.current;
    if (!book) return;
    const strips = book.querySelectorAll<HTMLElement>('.bk-strip');
    const n = strips.length;
    // Sách đóng thì nằm giữa, mở ra thì dịch sang cho gáy về giữa
    const closed = turn === 0 ? 1 - p.current : turn === null && at === 0 ? 1 : 0;
    book.style.transform = single ? '' : `translateX(${-25 * closed}%)`;
    const angles = Array.from(strips, (_, i) => {
      const lag = n > 1 ? CURL * (1 - i / (n - 1)) : 0;
      return 180 * ease(clamp01(p.current * (1 + (n > 1 ? CURL : 0)) - lag));
    });
    // Độ tối ở mối nối thứ j: lấy góc giữa hai dải kề nhau để bóng chuyển liền, không thành sọc
    const dark = (j: number) =>
      Math.sin((((angles[Math.max(0, j - 1)] + angles[Math.min(n - 1, j)]) / 2) * Math.PI) / 180);
    strips.forEach((el, i) => {
      // Mỗi dải vặn thêm một chút nên góc dưới nhấc lên trước, như có tay nâng
      const twist = n > 1 ? -0.55 * Math.sin(Math.PI * p.current) : 0;
      el.style.transform = `rotateY(${(angles[i - 1] ?? 0) - angles[i]}deg) skewY(${twist}deg)`;
      const shades = el.querySelectorAll<HTMLElement>(':scope > .bk-face > i');
      // Mặt sau lật ngược nên mép trái của nó là mối nối phía ngoài
      [dark(i) * 0.34, dark(i + 1) * 0.34, dark(i + 1) * 0.22, dark(i) * 0.22].forEach((o, k) => {
        shades[k].style.opacity = o.toFixed(3);
      });
    });
    const lift = Math.sin(Math.PI * p.current);
    const cast = (side: string, o: number) => {
      const el = book.querySelector<HTMLElement>(`.bk-side--${side} .bk-sheet > i`);
      if (el) el.style.opacity = turn === null ? '0' : o.toFixed(3);
    };
    cast('right', lift * (1 - p.current * 0.6));
    cast('left', lift * p.current);
  }, [at, turn, single]);

  useLayoutEffect(paint, [paint]);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const paintRef = useRef(paint);
  paintRef.current = paint;

  /** Thả cho tờ giấy tự đổ về một phía. */
  const settle = (b: number, to: 0 | 1) => {
    const from = p.current;
    const ms = Math.max(260, (b === 0 ? COVER_MS : TURN_MS) * Math.abs(to - from));
    let start = 0;
    let frames = 0;
    const step = (now: number) => {
      start ||= now;
      frames++;
      const t = clamp01((now - start) / ms);
      // Lật từ đầu thì êm hai đầu; thả giữa chừng thì chỉ hãm lúc chạm trang
      p.current = from + (to - from) * (from === 0 || from === 1 ? ease(t) : 1 - (1 - t) ** 2);
      paintRef.current();
      if (t < 1) raf.current = requestAnimationFrame(step);
      else {
        // Máy lật không kịp (dưới ~35 hình/giây): lần sau ghép ít dải hơn, cuối cùng là tờ phẳng
        if (b > 0 && ms > 500 && (now - start) / frames > 28) setSegs((n) => (n > 6 ? 6 : 1));
        setAt(b + to);
        setTurn(null);
      }
    };
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(step);
  };

  const go = (dir: 1 | -1) => {
    const b = dir > 0 ? at : at - 1;
    if (turn !== null || b < 0 || b >= last) return;
    if (prefersReducedMotion()) {
      setAt(at + dir);
      return;
    }
    p.current = dir > 0 ? 0 : 1;
    setTurn(b);
    settle(b, dir > 0 ? 1 : 0);
  };

  // Cuộn tới nơi thì sách tự mở bìa, một lần
  const openRef = useRef(() => {});
  openRef.current = () => {
    if (at === 0) go(1);
  };
  useEffect(() => {
    if (!seen) return;
    // Tải và giải nén sẵn ảnh các trang sau để lật tới không bị trắng
    for (const s of pages) {
      const img = new Image();
      img.src = s.img;
      img.decode().catch(() => {}); // ảnh hỏng thì trang tự hiện khung trống như thường
    }
    const t = setTimeout(() => openRef.current(), 600);
    return () => clearTimeout(t);
  }, [seen, pages]);

  /* ----- Kéo mép giấy bằng chuột hoặc ngón tay ----- */
  const at01 = (x: number) => {
    const r = bookRef.current!.getBoundingClientRect();
    const u = (x - (r.left + r.width / 2)) / (r.width / 2); // 1 = mép phải, 0 = gáy, -1 = mép trái
    return Math.acos(Math.min(1, Math.max(-1, u))) / Math.PI;
  };
  const down = (dir: 1 | -1) => (e: PointerEvent<HTMLDivElement>) => {
    const b = dir > 0 ? at : at - 1;
    if (turn !== null || b < 0 || b >= last || e.button !== 0) return;
    if (prefersReducedMotion()) return go(dir);
    e.currentTarget.setPointerCapture(e.pointerId);
    p.current = dir > 0 ? 0 : 1;
    drag.current = { b, x: e.clientX, p: at01(e.clientX), moved: false };
    setTurn(b);
  };
  const move = (dir: 1 | -1) => (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    if (Math.abs(e.clientX - d.x) > 6) d.moved = true;
    if (!d.moved) return;
    // Màn hẹp: gáy nằm ở mép trái màn hình nên kéo hết bề ngang trang là lật xong
    p.current = single
      ? clamp01((dir > 0 ? 0 : 1) - (e.clientX - d.x) / (bookRef.current!.offsetWidth / 2))
      : clamp01((dir > 0 ? 0 : 1) + at01(e.clientX) - d.p);
    paint();
  };
  const up = (dir: 1 | -1) => () => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    const onward = !d.moved || (dir > 0 ? p.current > 0.28 : p.current < 0.72); // chỉ chạm nhẹ cũng lật
    settle(d.b, onward === dir > 0 ? 1 : 0);
  };
  const cancel = () => {
    const d = drag.current;
    drag.current = null;
    if (d) settle(d.b, at > d.b ? 1 : 0);
  };
  const grab = (dir: 1 | -1) => ({
    onPointerDown: down(dir),
    onPointerMove: move(dir),
    onPointerUp: up(dir),
    onPointerCancel: cancel,
  });

  return { single, at, turn, segs, viewRef, bookRef, go, grab };
}
