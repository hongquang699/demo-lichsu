import { useEffect, useRef, type MouseEvent, type PointerEvent, type ReactNode } from 'react';
import { prefersReducedMotion } from '../history/hooks';
import { sections } from './content';
import { Edge } from './Edge';
import { showPhoto } from './Lightbox';
import { burst } from './Petals';
import { clamp } from './shared';
import { useScrollProgress } from './useScrollProgress';

/* ---------- Cảnh 4: ánh mặt trời ----------
   Trời đỏ sẫm, một mặt trời khắc gỗ mọc dần theo tay cuộn, trời sáng lên thành đỏ phượng, đoạn văn sáng theo.
   Tia nắng vươn về phía con trỏ hay ngón tay, bấm mặt trời thì nắng bung ra một nhịp. */

const { heading, body, img } = sections.quy;

// Số ngẫu nhiên cố định: nét khắc không đều nhưng lần nào mở trang cũng y như nhau
let seed = 11;
const rnd = (a: number, b: number) => {
  seed = (seed * 16807) % 2147483647;
  return a + ((b - a) * seed) / 2147483647;
};
const n = (x: number) => x.toFixed(1);

/** Nêm khắc: gốc rộng ở y = 0, nhọn dần lên phía âm, hai cạnh mẻ. */
function wedge(wide: number, long: number) {
  const left: string[] = [];
  const right: string[] = [];
  for (const t of [0, 0.22, 0.4, 0.63, 0.82]) {
    const w = (wide / 2) * (1 - t * 0.86);
    left.push(`${n(-w - rnd(-0.16, 0.16) * w)} ${n(-long * (t + rnd(0, 0.06)))}`);
    right.unshift(`${n(w + rnd(-0.16, 0.16) * w)} ${n(-long * (t + rnd(0, 0.06)))}`);
  }
  return `M${left.join('L')}L${n(rnd(-3, 3))} ${n(-long)}L${right.join('L')}Z`;
}

const R = 250; // bán kính mặt trời; cả hình vẽ tính theo khung -500…500
const RAYS = Array.from({ length: 40 }, (_, i) => {
  const big = i % 5 === 0 || i % 5 === 3;
  const long = big ? rnd(104, 138) : i % 5 === 1 ? rnd(26, 40) : rnd(58, 92);
  const wide = big ? rnd(26, 38) : rnd(9, 20);
  // Tia lớn có thêm một rãnh đục dọc giữa
  const slit = big ? `M${n(rnd(-4, 4))} -9l${n(rnd(2, 4))} ${n(-long * rnd(0.2, 0.3))}l${n(rnd(-4, -2))} ${n(-long * rnd(0.2, 0.35))}l${n(rnd(-4, -2))} ${n(long * 0.25)}Z` : '';
  return { at: i * 9 + rnd(-2.2, 2.2), d: wedge(wide, long) + slit };
});
/** Vết đục vòng quanh mặt trời, xen giữa các tia. */
const ARCS = Array.from({ length: 46 }, () => {
  const r = R + rnd(9, 96);
  const from = rnd(0, 6.28);
  const to = from + rnd(0.04, 0.15);
  return `M${n(Math.cos(from) * r)} ${n(Math.sin(from) * r)}A${n(r)} ${n(r)} 0 0 1 ${n(Math.cos(to) * r)} ${n(Math.sin(to) * r)}`;
}).join('');
/** Nền trời khắc những vệt dài toả từ mặt trời, sẫm hơn nền nên chữ đè lên vẫn rõ. */
const GLOW = Array.from({ length: 23 }, (_, i) => ({ at: i * (360 / 23) + rnd(-4, 4), d: wedge(rnd(26, 58), rnd(420, 700)) }));
const DISC = Array.from({ length: 90 }, (_, i) => {
  const a = (i / 90) * Math.PI * 2;
  const r = R + rnd(-4, 4);
  return `${n(Math.cos(a) * r)} ${n(Math.sin(a) * r)}`;
}).join('L');
/** Vết đục ngang mặt trời. */
const CUTS = Array.from({ length: 58 }, (_, i) => {
  const y = -R + 8 + i * ((2 * R - 16) / 57) + rnd(-3, 3);
  const half = Math.sqrt(Math.max(0, R * R - y * y));
  const w = rnd(0.12, 0.5) * half;
  const x = rnd(-half, half - w * 2 + 14);
  const h = rnd(0.8, 2.4);
  return `M${n(x)} ${n(y)}l${n(w)} ${n(-h)}l${n(w)} ${n(h)}l${n(-w)} ${n(h)}Z`;
}).join('');

const DEG = Math.PI / 180;

/** Các tia nắng như lò xo: mỗi tia co giãn tới độ dài đích rồi nằm yên, nằm yên hết thì thôi vẽ. */
function useRays() {
  const ref = useRef<SVGGElement>(null);
  const loop = useRef({ raf: 0, aim: -90, near: 0.6, held: false, len: RAYS.map(() => 1), vel: RAYS.map(() => 0) });

  const wake = () => {
    const l = loop.current;
    if (l.raf || prefersReducedMotion()) return;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000);
      last = now;
      let moving = false;
      RAYS.forEach((ray, i) => {
        const a = ray.at - 90; // 0 độ là hướng sang phải
        const toward = Math.max(0, Math.cos((a - l.aim) * DEG)) ** 5;
        // Bên trái là chữ, tia chỉ được vươn vừa hết khoảng trống; bên phải thì tha hồ
        const side = (1 + Math.cos(a * DEG)) / 2;
        const to = 0.6 + 0.4 * side + toward * l.near * (0.4 + 0.9 * side);
        l.vel[i] += ((to - l.len[i]) * 90 - l.vel[i] * 9) * dt;
        l.len[i] = clamp(l.len[i] + l.vel[i] * dt, 0.3, 1 + 1.4 * side);
        if (Math.abs(l.vel[i]) + Math.abs(to - l.len[i]) < 0.004) return;
        moving = true;
        ref.current?.children[i].firstElementChild?.setAttribute('transform', `scale(1 ${l.len[i].toFixed(3)})`);
      });
      l.raf = moving ? requestAnimationFrame(step) : 0;
    };
    l.raf = requestAnimationFrame(step);
  };

  useEffect(() => () => cancelAnimationFrame(loop.current.raf), []);

  /** Hướng nắng (độ) và độ vươn 0 → 1. `held`: hướng do con trỏ giữ, cuộn trang không giành lại. */
  const aim = (deg: number, near: number, held = false) => {
    if (loop.current.held && !held) return;
    Object.assign(loop.current, { aim: deg, near, held });
    wake();
  };
  const release = () => {
    loop.current.held = false;
  };
  const flare = () => {
    loop.current.vel = loop.current.vel.map((v, i) => v + (i % 2 ? 9 : 6));
    wake();
  };
  return { ref, aim, release, flare };
}

/** Đoạn văn sáng dần khi đi lên giữa màn hình. */
function Lit({ children }: { children: ReactNode }) {
  const ref = useScrollProgress<HTMLParagraphElement>('pass');
  return <p ref={ref}>{children}</p>;
}

export function Fund() {
  const rays = useRays();
  const sunRef = useRef<HTMLButtonElement>(null);
  // Không ai chạm thì nắng tự quét: lúc mới ló hắt lên trời, rồi ngả dần sang phía chữ
  const ref = useScrollProgress<HTMLElement>('pin', (p) => rays.aim(-80 - p * 125, 0.8));

  const follow = (e: PointerEvent) => {
    const r = sunRef.current?.getBoundingClientRect();
    if (!r) return;
    const x = e.clientX - r.left - r.width / 2;
    const y = e.clientY - r.top - r.height / 2;
    rays.aim(Math.atan2(y, x) / DEG, clamp(Math.hypot(x, y) / r.width, 0.35), true);
  };
  const shine = (e: MouseEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    rays.flare();
    burst(r.left + r.width / 2, r.top + r.height / 2, 18, 2);
  };

  return (
    <section ref={ref} id="ap-nang" className="fd" onPointerMove={follow} onPointerDown={follow} onPointerLeave={rays.release}>
      <Edge color="var(--ap-paper)" />
      <h2>{heading}</h2>
      <div className="fd__stage">
        <div className="fd__sky">
          <svg className="fd__glow" viewBox="-1000 -1000 2000 2000" aria-hidden="true">
            {GLOW.map((g) => (
              <path key={g.at} d={g.d} transform={`rotate(${n(g.at)}) translate(0 ${-R - 40})`} />
            ))}
          </svg>
          <svg className="fd__rays" viewBox="-500 -500 1000 1000" aria-hidden="true">
            <path className="fd__arcs" d={ARCS} />
            <g ref={rays.ref}>
              {RAYS.map((r) => (
                <g key={r.at} transform={`rotate(${n(r.at)}) translate(0 ${-R - 16})`}>
                  <path d={r.d} />
                </g>
              ))}
            </g>
          </svg>
          <button ref={sunRef} type="button" className="fd__sun" onClick={shine} aria-label="Mặt trời, bấm cho nắng bung ra">
            <svg viewBox="-256 -256 512 512" aria-hidden="true">
              <path d={`M${DISC}Z`} />
              <path className="fd__cuts" d={CUTS} />
            </svg>
          </button>
          {img && (
            <button
              type="button"
              className="fd__photo ap-print"
              aria-label={`Xem ảnh lớn: ${heading}`}
              onClick={(e) => showPhoto([{ roll: 0, label: heading, img }], 0, e.currentTarget)}
            >
              <img src={img} alt="" width={900} height={600} loading="lazy" decoding="async" />
            </button>
          )}
        </div>
      </div>
      <div className="fd__text">
        {body.split('\n').map((p, i) => (
          <Lit key={i}>{p}</Lit>
        ))}
      </div>
    </section>
  );
}
