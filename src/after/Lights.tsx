import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { prefersReducedMotion, useInView, useVisible } from '../history/hooks';
import { film } from './content';
import { Edge } from './Edge';
import { showPhoto } from './Lightbox';
import { BackStrand, Bulb, plan, Wires } from './LightsRig';
import { clamp } from './shared';
import { useScrollProgress } from './useScrollProgress';

/* ---------- Cảnh 6: đêm hội khóa ----------
   Cảnh dính, cuộn trang là đi dọc theo dây đèn. Mỗi tấm ảnh là một con lắc kẹp trên dây: dây chạy nhanh chậm thì ảnh
   đung đưa theo gia tốc, đẩy một tấm thì tấm bên cạnh lay theo. Kéo ngang bằng tay cũng đi được. */

const STIFF = 24; // độ kéo về của con lắc, chu kỳ khoảng 1,3 giây
const DAMP = 1.5;
const LINK = 5; // tấm bên cạnh lay theo mạnh hay nhẹ

export function Lights() {
  const photos = film[0];
  const n = photos.length;
  const still = prefersReducedMotion();
  const [size, setSize] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }));
  const rig = plan(n, size.w, size.h);
  const [hot, setHot] = useState(-1); // ảnh đang được rê tới, bóng phía trên nó sáng rực
  const [bulbs, setBulbs] = useState<Record<number, boolean>>({}); // bóng nào người xem đã bấm

  const [stageRef, on] = useVisible<HTMLDivElement>(0);
  const [trackRef, lit] = useInView<HTMLDivElement>(0);
  const backRef = useRef<HTMLDivElement>(null);
  const prints = useRef<(HTMLElement | null)[]>([]);
  const far = useRef(0);
  far.current = Math.max(0, rig.width - size.w);

  // Trạng thái chuyển động, đổi mỗi khung hình nên không để trong state
  const m = useRef({ p: 0, pan: 0, x: 0, v: 0, flick: 0, raf: 0, last: 0, a: [] as number[], w: [] as number[] }).current;

  const step = (now: number) => {
    const dt = Math.min(0.032, Math.max(0.004, (now - m.last) / 1000));
    m.last = now;
    if (!drag.current) {
      m.pan += m.flick * dt;
      m.flick *= Math.exp(-dt * 2.6);
    }
    const base = -m.p * far.current;
    const want = clamp(base + m.pan, -far.current, 0);
    m.pan = want - base;
    const x = m.x + (want - m.x) * (1 - Math.exp(-dt * 11));
    const v = (x - m.x) / dt;
    const push = clamp((m.v - v) / dt, -5000, 5000) / 420;
    m.x = x;
    m.v = v;
    let busy = Math.abs(want - x) > 0.3 || Math.abs(m.flick) > 8;
    const before = [...m.a];
    for (let i = 0; i < n; i++) {
      const a = before[i] ?? 0;
      const near = (before[i - rig.rows] ?? a) + (before[i + rig.rows] ?? a) - 2 * a;
      const w = (m.w[i] ?? 0) + (push * (0.85 + (i % 3) * 0.15) - STIFF * Math.sin(a) + LINK * near) * dt;
      m.w[i] = w * Math.exp(-dt * DAMP);
      m.a[i] = clamp(a + m.w[i] * dt, -0.6, 0.6);
      if (Math.abs(m.a[i]) > 0.003 || Math.abs(m.w[i]) > 0.02) busy = true;
    }
    if (trackRef.current) trackRef.current.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
    if (backRef.current) backRef.current.style.transform = `translate3d(${(x * 0.22).toFixed(1)}px, 0, 0)`;
    prints.current.forEach((el, i) => {
      if (el) el.style.transform = `rotate(${(m.a[i] ?? 0).toFixed(4)}rad)`;
    });
    m.raf = busy ? requestAnimationFrame(stepRef.current) : 0;
  };
  const stepRef = useRef(step);
  stepRef.current = step;
  const wake = () => {
    if (still || m.raf) return;
    m.last = performance.now();
    m.raf = requestAnimationFrame(stepRef.current);
  };

  const ref = useScrollProgress<HTMLElement>('pin', (p) => {
    m.p = p;
    wake();
  }, false);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const ro = new ResizeObserver(() => {
      setSize({ w: stage.clientWidth, h: stage.clientHeight });
      wake();
    });
    ro.observe(stage);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(m.raf);
      m.raf = 0;
    };
  }, []);

  const drag = useRef<{ x: number; t: number; moved: boolean } | null>(null);
  const dragged = useRef(false);
  const down = (e: PointerEvent) => {
    if (e.button || still) return;
    dragged.current = false;
    m.flick = 0;
    drag.current = { x: e.clientX, t: e.timeStamp, moved: false };
  };
  const move = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (!d.moved) {
      if (Math.abs(dx) < 6) return;
      d.moved = dragged.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      e.currentTarget.classList.add('is-held');
    }
    const dt = Math.max(1, e.timeStamp - d.t) / 1000;
    m.flick += (dx / dt - m.flick) * 0.35;
    m.pan += dx;
    d.x = e.clientX;
    d.t = e.timeStamp;
    wake();
  };
  const up = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    drag.current = null;
    e.currentTarget.classList.remove('is-held');
    if (!d?.moved || e.timeStamp - d.t > 80) m.flick = 0;
    m.flick = clamp(m.flick, -3500, 3500);
    wake();
  };

  /** Đẩy một tấm: chạm lệch bên nào thì tấm ảnh văng sang bên kia. */
  const nudge = (e: PointerEvent<HTMLElement>, i: number) => {
    if (drag.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    m.w[i] = (m.w[i] ?? 0) + (e.clientX < r.left + r.width / 2 ? -1.5 : 1.5);
    wake();
  };

  // Màn hình ngang: tựa đề là "tấm" đầu tiên trên dây. Màn hình dọc: đứng yên trên đầu cảnh
  const title = (
    <h2 className="lt__title">
      Họp <br />
      khóa
    </h2>
  );
  const isOff = (k: number) => bulbs[k] === false;

  return (
    <section ref={ref} id="ap-khoa" className={`lt${on ? ' is-on' : ''}${lit ? ' is-lit' : ''}`}>
      <Edge color="var(--ap-paper)" />
      <div
        ref={stageRef}
        className="lt__stage"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onClickCapture={(e) => {
          if (dragged.current) e.stopPropagation(); // vừa kéo dây xong, không phải bấm
          dragged.current = false;
        }}
      >
        <div ref={backRef} className="lt__back" aria-hidden="true">
          <BackStrand width={size.w + far.current * 0.22} height={size.h} />
        </div>
        <div ref={trackRef} className="lt__track" style={{ width: rig.width }}>
          <Wires rig={rig} height={size.h} />
          {rig.rows === 1 && title}
          {rig.bulbs.map((b, k) => (
            <Bulb
              key={k}
              x={b.x}
              y={b.y}
              size={rig.bulb}
              off={isOff(k)}
              hot={hot >= 0 && b.photo === hot}
              // bóng đã bấm tay thì sáng ngay, không chờ tới lượt
              wait={k in bulbs ? 0 : 250 + (b.x / size.w) * 1100}
              onClick={() => setBulbs((s) => ({ ...s, [k]: isOff(k) }))}
            />
          ))}
          {photos.map((f, i) => {
            const h = rig.hooks[i];
            return (
              <figure
                key={f.img}
                ref={(el) => {
                  prints.current[i] = el;
                }}
                className={`lt__photo${rig.bulbs.some((b, k) => b.photo === i && isOff(k)) ? ' is-dim' : ''}`}
                style={{ left: h.x - h.w / 2, top: h.y, width: h.w } as CSSProperties}
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse') setHot(i);
                  nudge(e, i);
                }}
                onPointerLeave={() => setHot(-1)}
                onFocus={(e) => {
                  setHot(i);
                  if (!e.target.matches(':focus-visible')) return;
                  m.flick = 0;
                  m.pan = size.w / 2 - h.x + m.p * far.current;
                  wake();
                }}
                onBlur={() => setHot(-1)}
                onClick={(e) => showPhoto(photos, i, e.currentTarget)}
              >
                <svg className="lt__peg" viewBox="0 0 24 58" aria-hidden="true">
                  <path d="M5 2 11 1 11.4 56 7 57 4 40Z M13 1 19 2.4 20 41 17 57 12.6 56Z" />
                  <path className="lt__pin" d="M3 21 21 19.6 21 24 3 25.4Z" />
                </svg>
                <div className="ap-print">
                  <button type="button" aria-label={`Xem ảnh lớn: ${f.label}`}>
                    <img src={f.img} alt="" width={900} height={600} loading="lazy" decoding="async" draggable={false} />
                  </button>
                  <figcaption>{f.label}</figcaption>
                </div>
              </figure>
            );
          })}
        </div>
        {rig.rows > 1 && title}
        <p className="lt__hint">{still ? 'Bấm vào ảnh để xem lớn' : 'Kéo dây đèn, bấm bóng đèn thử xem'}</p>
      </div>
    </section>
  );
}
