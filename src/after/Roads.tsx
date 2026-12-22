import {
  Fragment,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
} from 'react';
import { prefersReducedMotion, useVisible } from '../history/hooks';
import { film, links, sections } from './content';
import { Edge } from './Edge';
import { showPhoto } from './Lightbox';
import { burst } from './Petals';
import { bend, chips, draw, indexAt, inked, place, smooth, type Box, type Pluck, type Pt, type Seg } from './RoadsMap';
import { Cyclist, Walker } from './RoadsWalkers';
import { art, clamp, LITE } from './shared';
import { useScrollProgress } from './useScrollProgress';

/* ---------- Cảnh 2: muôn nẻo ----------
   Bốn lối đi trong tranh cổng trường chạy tiếp xuống dưới, song song rồi cắt nhau; mỗi chỗ cắt là một tấm ảnh gặp mặt.
   Cuộn tới đâu đường vẽ tới đó, hai người bạn mỗi người một đường. Đường căng như dây đàn: lướt ngang qua là bật lên rồi rung tắt dần. */

const s = sections.ket_noi;
const photos = film[1];
const paras = s.body.split('\n').filter((p) => p.trim());

/** Chỗ đặt ảnh trên màn hình rộng, tính bằng % bề ngang: [bề rộng, cách mép trái, lấn lên ảnh trước, độ nghiêng]. Hết thì quay vòng. */
const SLOTS = [
  [45, 27, -7, -1],
  [24, 5, 7, 2],
  [29, 61, 11, -1.6],
  [35, 28, 1, 1.2],
  [25, 65, 9, -2],
  [39, 50, -5, 1],
  [26, 8, 15, -2.2],
  [31, 34, -2, 1.4],
  [24, 66, 10, -1.2],
  [42, 7, 4, 1.4],
];
/** Lối đi ở mép dưới tranh: [x trái, x phải, độ dốc], theo tỉ lệ bề ngang tranh. Bản dọc cắt giữa tranh nên chỉ còn hai lối giữa. */
const EXITS = {
  wide: [
    [0.09, 0.194, -1.66],
    [0.3295, 0.432, -0.37],
    [0.5815, 0.684, 0.44],
    [0.825, 0.9265, 1.68],
  ],
  tall: [
    [0.188, 0.376, -0.37],
    [0.65, 0.838, 0.44],
  ],
};
const TALL = '(max-width: 760px)';

/** Đoạn văn đầu đứng trước mọi tấm ảnh, các đoạn sau chia đều trong chồng ảnh. */
const say = (i: number) => paras.filter((_, k) => k > 0 && Math.round((k * photos.length) / paras.length) === i);

export function Roads() {
  const [segs, setSegs] = useState<Seg[]>([]);
  const [lit, setLit] = useState(-1);
  const skyRef = useScrollProgress<HTMLDivElement>('pass');
  const [stageRef, on] = useVisible<HTMLElement>(0);
  const picRef = useRef<HTMLDivElement>(null);
  const footRef = useRef<HTMLDivElement>(null);
  const groups = useRef<(SVGGElement | null)[]>([]);
  const men = useRef<(HTMLDivElement | null)[]>([]);
  const net = useRef({ segs: [] as Seg[], shown: [] as number[], front: 0, eye: 0, done: false });
  const down = useRef<Pt>([0, 0]);

  /* ----- Vẽ đường theo tay cuộn ----- */
  const reveal = () => {
    const { segs: list, shown, front, eye } = net.current;
    list.forEach((q, i) => {
      const g = groups.current[i];
      const end = q.pts.length - 1;
      const f = front >= q.pts[end][1] ? 1 : front <= q.pts[0][1] ? 0 : q.len[indexAt(q, front)] / q.len[end];
      if (!g || f === shown[i] || (f > 0 && f < 1 && Math.abs(f - shown[i]) < 0.004)) return;
      // Dây vừa căng xong thì ngân lên một tiếng
      if (f === 1 && shown[i] > 0.6 && !LITE) pluck(i, end >> 1, q.w * 0.2);
      shown[i] = f;
      g.style.display = f ? '' : 'none';
      for (const line of [g.children[0], g.children[1]]) (line as SVGElement).style.strokeDashoffset = String(100 - f * 100);
      g.classList.toggle('is-done', f === 1);
    });
    const foot = footRef.current;
    if (!foot || !list.length) return;
    men.current.forEach((el, i) => {
      const y = clamp(eye, 46, foot.offsetTop + foot.offsetHeight * (i ? 1 : 1.3));
      const at = place(list, list.some((q) => q.road === 2) ? i + 1 : i, y);
      if (!el || !at) return;
      if (Math.abs(at.lean) > 0.12) el.dataset.face = at.lean < 0 ? 'phai' : 'trai';
      el.style.transform = `translate(${at.x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      el.style.setProperty('--go', y.toFixed(0));
    });
    // Bốn ngả vừa nhập làm một thì tung hoa
    const done = front > foot.offsetTop + foot.offsetHeight;
    if (done && !net.current.done) {
      const r = foot.getBoundingClientRect();
      if (r.top > 0) burst(r.left + r.width / 2, r.bottom, 30, 1.2);
    }
    net.current.done = done;
  };
  const landRef = useScrollProgress<HTMLDivElement>('pass', (p, el) => {
    const vh = window.innerHeight;
    const bottom = p * (vh + el.offsetHeight);
    net.current.front = prefersReducedMotion() ? 1e6 : bottom - vh * 0.16;
    net.current.eye = bottom - vh * 0.36;
    reveal();
  }, false);

  // Chữ và ảnh dàn xong (hay đổi cỡ, đổi phông) thì đo lại rồi vạch đường lại
  useEffect(() => {
    const land = landRef.current;
    const pic = picRef.current;
    if (!land || !pic) return;
    const measure = () => {
      const W = land.clientWidth;
      const pw = pic.offsetWidth;
      const px = pic.offsetLeft;
      const exits = EXITS[matchMedia(TALL).matches ? 'tall' : 'wide'].map(([a, b, slope]) => ({
        x: px + ((a + b) / 2) * pw,
        wide: (b - a) * pw,
        slope,
      }));
      const blocks = [...land.querySelectorAll<HTMLElement>('[data-block]')].map(
        (el): Box => ({
          x0: el.offsetLeft,
          x1: el.offsetLeft + el.offsetWidth,
          y0: el.offsetTop,
          y1: el.offsetTop + el.offsetHeight,
          photo: el.dataset.block ? Number(el.dataset.block) : undefined,
        }),
      );
      const foot = footRef.current!;
      setSegs(
        draw(W, land.offsetHeight, clamp(W * 0.042, 30, 84), exits, blocks, [
          foot.offsetLeft + foot.offsetWidth / 2,
          foot.offsetTop + foot.offsetHeight,
        ]),
      );
    };
    const ro = new ResizeObserver(measure);
    ro.observe(land);
    return () => ro.disconnect();
  }, [landRef]);

  useLayoutEffect(() => {
    net.current.segs = segs;
    net.current.shown = [];
    plucks.current.clear();
    reveal();
  }, [segs]);

  /* ----- Dây đàn ----- */
  const plucks = useRef(new Map<number, Pluck>());
  const raf = useRef(0);
  const last = useRef<Pt | null>(null);

  const write = (i: number, pts: Pt[]) => {
    const g = groups.current[i];
    if (!g) return;
    const q = net.current.segs[i];
    g.children[0].setAttribute('d', inked(q, pts));
    g.children[1].setAttribute('d', smooth(pts));
    g.children[2].setAttribute('d', chips(q, pts));
  };
  const ring = (now: number) => {
    raf.current = 0;
    let moving = false;
    for (const [i, p] of plucks.current) {
      const q = net.current.segs[i];
      const pts = q && bend(q, p, Math.max(now, p.t0));
      if (pts) write(i, pts);
      else if (q) write(i, q.pts);
      if (!pts) plucks.current.delete(i);
      if (pts && p.t0) moving = true;
    }
    if (moving) raf.current = requestAnimationFrame(ring);
  };
  const wake = () => {
    raf.current ||= requestAnimationFrame(ring);
  };
  const pluck = (i: number, at: number, pull: number, hold = false) => {
    if (prefersReducedMotion()) return;
    plucks.current.set(i, { at, pull, t0: hold ? 0 : performance.now() });
    wake();
  };
  const letGo = () => {
    last.current = null;
    for (const p of plucks.current.values()) if (!p.t0) p.t0 = performance.now();
    wake();
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const strum = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const was = last.current;
    last.current = [x, y];
    if (!was || Math.hypot(x - was[0], y - was[1]) > 500) return;
    net.current.segs.forEach((q, i) => {
      const end = q.pts.length - 1;
      if (y < q.pts[0][1] || y > q.pts[end][1] || y > net.current.front) return;
      const at = indexAt(q, y);
      const off = (x - q.pts[at][0]) * q.norm[at][0];
      const p = plucks.current.get(i);
      const max = q.w * 1.1;
      if (p && !p.t0) {
        // Đang mắc vào ngón tay: kéo quá căng thì tuột
        if (Math.abs(off) > max) p.t0 = performance.now();
        else Object.assign(p, { at, pull: off });
        wake();
        return;
      }
      const k = indexAt(q, clamp(was[1], q.pts[0][1], q.pts[end][1]));
      const before = (was[0] - q.pts[k][0]) * q.norm[k][0];
      if (before * off > 0 || before === off) return;
      if (at > q.free + 2 && at < end - 2) pluck(i, at, clamp(off, -max, max), Math.abs(off) < max);
    });
  };

  /* ----- Ảnh ----- */
  const lift = (i: number) => {
    setLit(i);
    if (i < 0) return;
    net.current.segs.forEach((q, k) => {
      const [a, b] = q.ends;
      if ((a === i || b === i) && net.current.shown[k] === 1)
        pluck(k, a === i ? 14 : q.pts.length - 15, (k % 2 ? 1 : -1) * q.w * 0.2);
    });
  };
  const open = (i: number) => (e: MouseEvent<HTMLButtonElement>) => {
    // Vuốt qua ảnh để gảy đường thì không mở; bấm phím thì detail là 0
    if (e.detail && Math.hypot(e.clientX - down.current[0], e.clientY - down.current[1]) > 8) return;
    showPhoto(photos, i, e.currentTarget.closest('figure'));
  };

  const words = (list: string[], dau = '') =>
    list.map((p) => (
      <div key={p} className={`rd__say${dau}`} data-block="">
        <p>{p}</p>
        {dau && <p className="rd__hint">Thử lướt ngang một con đường</p>}
      </div>
    ));

  return (
    <section ref={stageRef} id="ap-neo" className={`rd${on ? ' is-on' : ''}`}>
      <div ref={skyRef} className="rd__sky">
        <Edge color="var(--ap-paper)" />
        <img className="rd__cloud" src={art('may.webp')} alt="" width={433} height={137} loading="lazy" decoding="async" />
        <img
          className="rd__cloud rd__cloud--xa"
          src={art('may.webp')}
          alt=""
          width={433}
          height={137}
          loading="lazy"
          decoding="async"
        />
        <h2>
          {s.heading.split(/(?<=,) /).map((part) => (
            <span key={part}>
              {part.split(' ').map((w, i) => (
                <i key={i} style={{ '--i': i } as CSSProperties}>
                  {w}{' '}
                </i>
              ))}
            </span>
          ))}
        </h2>
        <div ref={picRef} className="rd__pic">
          <picture>
            <source media={TALL} srcSet={art('ngay-san-nho.webp')} />
            <img
              src={art('ngay-san.webp')}
              alt="Học sinh đi trên những lối toả ra từ cổng trường THPT chuyên Phan Bội Châu"
              width={2000}
              height={660}
              loading="lazy"
              decoding="async"
            />
          </picture>
          <img
            className="rd__leaves"
            src={art('ngay-san-tan.webp')}
            alt=""
            width={2000}
            height={660}
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>

      <div
        ref={landRef}
        className="rd__land"
        onPointerMove={strum}
        onPointerDown={(e) => {
          down.current = [e.clientX, e.clientY];
          strum(e);
        }}
        onPointerUp={(e) => e.pointerType !== 'mouse' && letGo()}
        onPointerCancel={letGo}
        onPointerLeave={letGo}
      >
        <svg className="rd__net" aria-hidden="true">
          {segs.map((q, i) => (
            <g
              key={i}
              ref={(el) => {
                groups.current[i] = el;
              }}
              className={`rd__road rd__road--${q.hue}${lit >= 0 && q.ends.includes(lit) ? ' is-lit' : ''}`}
            >
              <path className="rd__ink" pathLength={100} d={inked(q, q.pts)} strokeWidth={q.w + clamp(q.w * 0.17, 7, 12)} />
              <path className="rd__face" pathLength={100} d={smooth(q.pts)} strokeWidth={q.w} />
              <path className="rd__chips" d={chips(q, q.pts)} />
              {q.mouth && (
                <>
                  <path className="rd__mouth" d={q.mouth.face} />
                  <path className="rd__lips" d={q.mouth.sides} />
                </>
              )}
            </g>
          ))}
        </svg>
        {[Cyclist, Walker].map((Man, i) => (
          <div
            key={i}
            ref={(el) => {
              men.current[i] = el;
            }}
            className={`rd-man rd-man--${i ? 'bo' : 'xe'}`}
          >
            <Man />
          </div>
        ))}

        {words(paras.slice(0, 1), ' rd__say--dau')}
        {photos.map((p, i) => {
          const [w, x, up, r] = SLOTS[i % SLOTS.length];
          return (
            <Fragment key={p.img}>
              {words(say(i))}
              <figure
                className="rd__meet ap-print"
                data-block={i}
                style={{ '--w': w, '--x': x, '--up': up, '--r': `${r}deg` } as CSSProperties}
                onPointerEnter={() => lift(i)}
                onPointerLeave={() => lift(-1)}
                onFocus={() => lift(i)}
                onBlur={() => lift(-1)}
              >
                <button type="button" onClick={open(i)} aria-label={`Xem ảnh lớn: ${p.label}`}>
                  <img src={p.img} alt="" width={900} height={600} loading="lazy" decoding="async" draggable={false} />
                </button>
                <figcaption>{p.label}</figcaption>
              </figure>
            </Fragment>
          );
        })}

        <div className="rd__end">
          <div className="rd__shore">
            <Edge color="var(--rd-soil)" />
          </div>
          <ul className="rd__sign" data-block="">
            {links.map((l) => (
              <li key={l.text}>
                {l.url ? (
                  <a href={l.url} target="_blank" rel="noreferrer">
                    <span>{l.text}</span>
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M5 19 19 5M8 5H19V16" />
                    </svg>
                  </a>
                ) : (
                  <p>{l.text}</p>
                )}
              </li>
            ))}
          </ul>
          <div ref={footRef} className="rd__foot" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
