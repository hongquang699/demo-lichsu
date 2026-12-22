import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type RefObject } from 'react';
import { prefersReducedMotion, useInView } from '../history/hooks';
import { type Photo } from './content';
import { showPhoto } from './Lightbox';
import { clamp } from './shared';

/* ---------- Ảnh rải khắp sân (màn hình rộng) ----------
   Mọi số đo tính bằng vw như bức tranh, nên đổi cỡ cửa sổ thì ảnh vẫn nằm đúng chỗ. x, y là tâm tấm ảnh. */

interface Spot {
  x: number;
  y: number;
  r: number; // độ nghiêng
  s: number; // co giãn
  z: number;
  wait: number; // ms, để ảnh tung ra so le
}

const SIZE = [21, 16, 19, 20, 16];
const wide = (i: number) => SIZE[i % SIZE.length];
const tall = (i: number) => wide(i) * 0.667 + 4.6; // thêm viền giấy và dòng chú thích
const HEAD = { x: 61.5, y: 32, w: 27, h: 32 }; // chỗ mặt trống, ảnh rơi thì tránh ra
const TOP = 43; // dưới chân tựa đề
const floor = (n: number) => TOP + 4 + Math.ceil(n / 5) * 22;

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const keepIn = (p: { x: number; y: number }, i: number, n: number, top = TOP) => {
  p.x = clamp(p.x, wide(i) / 2 + 2, 95 - wide(i) / 2);
  p.y = clamp(p.y, top + tall(i) / 2, floor(n) - 1 - tall(i) / 2);
};

/** Một lần rải: thả ngẫu nhiên rồi để các tấm đẩy nhau ra. `over` là tổng phần còn che nhau. */
function toss(n: number) {
  const all = Array.from({ length: n }, () => ({ x: rnd(10, 86), y: rnd(TOP + 8, floor(n) - 8) }));
  let over = 0;
  for (let round = 0; round < 120; round++) {
    over = 0;
    all.forEach((a, i) => {
      for (let j = i + 1; j < n; j++) {
        const b = all[j];
        const ox = (wide(i) + wide(j)) / 2 - Math.abs(a.x - b.x);
        const oy = (tall(i) + tall(j)) / 2 - Math.abs(a.y - b.y);
        if (ox <= 0 || oy <= 0) continue;
        over += ox * oy;
        const axis = ox < oy ? 'x' : 'y';
        const push = (Math.min(ox, oy) / 4) * (a[axis] < b[axis] ? 1 : -1);
        a[axis] -= push;
        b[axis] += push;
      }
      if (Math.abs(a.x - HEAD.x) < (wide(i) + HEAD.w) / 2) a.y = Math.max(a.y, HEAD.y + HEAD.h / 2 + tall(i) / 2);
      keepIn(a, i, n);
    });
  }
  return { all, over };
}

/** Rải thử nhiều lần, lấy lần các tấm ít che nhau nhất. */
function scatter(n: number): Spot[] {
  let best = toss(n);
  for (let k = 0; k < 14 && best.over > 0; k++) {
    const t = toss(n);
    if (t.over < best.over) best = t;
  }
  return best.all.map((p, i) => ({ ...p, r: rnd(-11, 11), s: 1, z: i + 1, wait: i * 55 }));
}

/** Trước khi trống gọi, ảnh xếp thành đống dưới chân trống. */
const heap = (n: number): Spot[] =>
  Array.from({ length: n }, (_, i) => ({ x: 42 + rnd(-4, 4), y: 60 + rnd(-2, 2), r: rnd(-16, 16), s: 1, z: i + 1, wait: 0 }));

export function YardSpread({ photos, beat, drum }: { photos: Photo[]; beat: number; drum: RefObject<HTMLElement> }) {
  const n = photos.length;
  const [ref, seen] = useInView<HTMLDivElement>(0.3);
  const [spots, setSpots] = useState(() => (prefersReducedMotion() ? scatter(n) : heap(n)));
  const top = useRef(n + 1);
  const drag = useRef<{ x: number; y: number; from: Spot; vx: number; vy: number; t: number; moved: boolean } | null>(null);
  const dragged = useRef(false);

  useEffect(() => {
    if (seen && !prefersReducedMotion()) setSpots(scatter(n));
  }, [seen, n]);

  // Đánh trống: ảnh bị hút về mặt trống rồi bật ra chỗ khác
  useEffect(() => {
    const r = drum.current?.getBoundingClientRect();
    const yard = ref.current?.getBoundingClientRect();
    if (!beat || !r || !yard) return;
    if (prefersReducedMotion()) return setSpots(scatter(n));
    const vw = window.innerWidth / 100;
    const x = (r.left + r.width / 2) / vw;
    const y = (r.top + r.height / 2 - yard.top) / vw;
    setSpots((all) => all.map((p) => ({ ...p, x, y, s: 0.3, wait: 0 })));
    const t = window.setTimeout(() => setSpots(scatter(n)), 340);
    return () => clearTimeout(t);
  }, [beat, n, drum, ref]);

  const down = (e: PointerEvent<HTMLElement>, i: number) => {
    if (e.button) return;
    dragged.current = false;
    drag.current = { x: e.clientX, y: e.clientY, from: spots[i], vx: 0, vy: 0, t: e.timeStamp, moved: false };
  };
  const move = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d) return;
    const vw = window.innerWidth / 100;
    const el = e.currentTarget;
    const x = d.from.x + (e.clientX - d.x) / vw;
    const y = d.from.y + (e.clientY - d.y) / vw;
    if (!d.moved) {
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6) return;
      d.moved = dragged.current = true;
      el.setPointerCapture(e.pointerId);
      el.classList.add('is-held');
      el.style.zIndex = `${++top.current}`;
    }
    const dt = Math.max(1, e.timeStamp - d.t) / 1000;
    d.vx += (e.movementX / vw / dt - d.vx) * 0.3;
    d.vy += (e.movementY / vw / dt - d.vy) * 0.3;
    d.t = e.timeStamp;
    el.style.setProperty('--x', `${x}`);
    el.style.setProperty('--y', `${y}`);
    el.style.setProperty('--r', `${d.from.r * 0.4 + clamp(d.vx * 0.12, -12, 12)}`); // tấm ảnh ngả theo chiều tay kéo
  };
  const up = (e: PointerEvent<HTMLElement>, i: number) => {
    const d = drag.current;
    drag.current = null;
    if (!d?.moved) return;
    e.currentTarget.classList.remove('is-held');
    const vw = window.innerWidth / 100;
    const glide = e.timeStamp - d.t < 60 ? 0.14 : 0; // dừng tay rồi mới thả thì không trôi
    const p = {
      ...d.from,
      x: d.from.x + (e.clientX - d.x) / vw + d.vx * glide,
      y: d.from.y + (e.clientY - d.y) / vw + d.vy * glide,
      r: d.from.r * 0.4 + clamp(d.vx * 0.12, -12, 12) + rnd(-2, 2),
      z: top.current,
      wait: 0,
    };
    keepIn(p, i, n, 2);
    setSpots((all) => all.map((q, j) => (j === i ? p : q)));
  };

  return (
    <div ref={ref} className="yd__spread" style={{ height: `${floor(n)}vw` }}>
      {photos.map((f, i) => {
        const p = spots[i];
        return (
          <figure
            key={f.img}
            className="ap-print yd__photo"
            style={
              { '--w': wide(i), '--x': p.x, '--y': p.y, '--r': p.r, '--s': p.s, zIndex: p.z, transitionDelay: `${p.wait}ms` } as CSSProperties
            }
            onPointerDown={(e) => down(e, i)}
            onPointerMove={move}
            onPointerUp={(e) => up(e, i)}
            onPointerCancel={(e) => up(e, i)}
            onClick={(e) => {
              if (!dragged.current) showPhoto(photos, i, e.currentTarget);
              dragged.current = false;
            }}
          >
            <button type="button" aria-label={`Xem ảnh lớn: ${f.label}`}>
              <img src={f.img} alt="" width={900} height={600} loading="lazy" decoding="async" draggable={false} />
            </button>
            <figcaption>{f.label}</figcaption>
          </figure>
        );
      })}
    </div>
  );
}
