import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../history/hooks';
import { pace } from './pace';

/* ---------- Cánh phượng ----------
   Một tấm canvas phủ cả màn hình, dùng chung cho mọi cảnh. Hết cánh hoa thì dừng vẽ hẳn.
   Cánh hoa bay theo gió, chuột hay ngón tay quét qua thì dạt ra, cuộn trang thì trôi theo trang. */

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  spin: number; // góc xoay phẳng
  vs: number;
  flip: number; // góc lật: cánh hoa mỏng dần rồi dày lại như đang xoay trong không khí
  vf: number;
  kind: number;
  life: number; // giây còn lại
}

const max = () => (pace.lite ? 45 : 140);
const driftMax = () => (pace.lite ? 9 : 24); // số cánh rơi lác đác khi bật `drift`
const petals: Petal[] = [];
let drifting = false;
let wake = () => {};

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const make = (p: Partial<Petal>): Petal => ({
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
  size: rnd(11, 22),
  spin: rnd(0, 6.3),
  vs: rnd(-1.6, 1.6),
  flip: rnd(0, 6.3),
  vf: rnd(1.4, 3.4),
  kind: (Math.random() * 3) | 0,
  life: 14,
  ...p,
});

/** Tung một nắm cánh phượng tại điểm (x, y) trên màn hình (clientX, clientY). `power` là sức tung. */
export function burst(x: number, y: number, count = 22, power = 1) {
  if (prefersReducedMotion()) return;
  const n = Math.min(pace.lite ? Math.ceil(count / 2) : count, max() - petals.length);
  for (let i = 0; i < n; i++) {
    const a = rnd(0, Math.PI * 2);
    const v = rnd(40, 300) * power;
    petals.push(make({ x: x + rnd(-12, 12), y: y + rnd(-12, 12), vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90 * power }));
  }
  wake();
}

/** Bật hoa rơi lác đác từ trên xuống (cảnh mở đầu, cảnh kết). */
export function drift(on: boolean) {
  drifting = on && !prefersReducedMotion();
  if (drifting) wake();
}

/** Ba kiểu cánh, vẽ sẵn một lần: mảng đỏ phẳng, viền mực, vài vết đục trắng như tranh khắc gỗ. */
function sprites() {
  return ['#d8392a', '#c02a1b', '#e8573f'].map((fill, k) => {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d')!;
    g.translate(32, 32);
    const shape = new Path2D('M0 27C-3 17-7 12-15 5-24-4-20-21-8-24-4-25-2-22 0-19 3-23 7-26 12-23 22-17 22-3 14 5 7 12 3 17 0 27Z');
    g.fillStyle = fill;
    g.fill(shape);
    g.clip(shape);
    g.strokeStyle = k === 1 ? '#fcf7e6' : '#ffd9b8';
    g.lineWidth = 1.6;
    g.lineCap = 'round';
    g.beginPath();
    for (const [x1, y1, x2, y2] of [[-1, 20, -9, -10], [1, 18, 1, -12], [2, 17, 11, -8], [-12, -4, -13, -13], [7, -12, 9, -18]]) {
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
    }
    g.stroke();
    return c;
  });
}

export function Petals() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const g = canvas?.getContext('2d');
    if (!canvas || !g || prefersReducedMotion()) return;
    const art = sprites();
    const dpr = pace.lite ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
    let W = 0;
    let H = 0;
    const size = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
    };
    size();

    let raf = 0;
    let last = 0;
    let scrollY = window.scrollY;
    const hand = { x: -999, y: -999, vx: 0, vy: 0, t: 0 };
    const onMove = (e: PointerEvent) => {
      const dt = Math.max(8, e.timeStamp - hand.t);
      hand.vx = ((e.clientX - hand.x) / dt) * 1000;
      hand.vy = ((e.clientY - hand.y) / dt) * 1000;
      if (dt > 200) hand.vx = hand.vy = 0;
      hand.x = e.clientX;
      hand.y = e.clientY;
      hand.t = e.timeStamp;
    };

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const dy = window.scrollY - scrollY;
      scrollY = window.scrollY;
      const t = now / 1000;
      const wind = Math.sin(t * 0.37) * 16 + Math.sin(t * 0.91) * 9;
      if (drifting && petals.length < driftMax() && Math.random() < dt * 5)
        petals.push(make({ x: rnd(-0.1, 1.05) * W, y: -24, vx: rnd(-10, 20), vy: rnd(20, 50), life: 40 }));
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = petals.length - 1; i >= 0; i--) {
        const p = petals[i];
        const dx = p.x - hand.x;
        const dyh = p.y - hand.y;
        const d2 = dx * dx + dyh * dyh;
        if (d2 < 16900 && now - hand.t < 120) {
          const f = (1 - Math.sqrt(d2) / 130) * dt * 7;
          p.vx += hand.vx * f;
          p.vy += hand.vy * f;
          p.vf += f * 3;
        }
        const drag = Math.exp(-dt * 1.7);
        const sway = Math.sin(p.flip) * 34; // cánh lật mặt nào thì liệng sang bên ấy
        p.vx = p.vx * drag + (wind + sway) * (1 - drag);
        p.vy = p.vy * drag + (58 + p.size * 1.4) * (1 - drag);
        p.x += p.vx * dt;
        p.y += p.vy * dt - dy * 0.85;
        p.spin += p.vs * dt;
        p.flip += Math.min(p.vf, 9) * dt;
        p.life -= dt;
        if (p.y > H + 40 || p.y < -H * 0.6 || p.x < -160 || p.x > W + 160 || p.life <= 0) {
          petals.splice(i, 1);
          continue;
        }
        const c = Math.cos(p.spin) * dpr;
        const s = Math.sin(p.spin) * dpr;
        const w = 0.25 + 0.75 * Math.abs(Math.cos(p.flip));
        g.setTransform(c * w, s * w, -s, c, p.x * dpr, p.y * dpr);
        g.globalAlpha = Math.min(1, p.life * 1.5);
        g.drawImage(art[p.kind], -p.size / 2, -p.size / 2, p.size, p.size);
      }
      g.globalAlpha = 1;
      if (petals.length || drifting) raf = requestAnimationFrame(step);
      else {
        raf = 0;
        canvas.hidden = true; // không giữ một lớp phủ trống trên màn hình
      }
    };
    wake = () => {
      if (raf) return;
      canvas.hidden = false;
      last = performance.now();
      scrollY = window.scrollY;
      raf = requestAnimationFrame(step);
    };
    if (drifting || petals.length) wake();
    window.addEventListener('resize', size);
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      wake = () => {};
      petals.length = 0;
      drifting = false;
      window.removeEventListener('resize', size);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return <canvas ref={ref} className="ap-petals" aria-hidden="true" hidden />;
}
