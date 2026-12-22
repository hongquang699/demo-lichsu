import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { prefersReducedMotion, useVisible } from '../history/hooks';
import { gifts, sections as s } from './content';
import { Edge } from './Edge';
import { showPhoto } from './Lightbox';
import { Paras } from './Paras';
import { burst } from './Petals';
import { art } from './shared';
import { useScrollProgress } from './useScrollProgress';

/* ---------- Cảnh 3: cây phượng và sổ vàng ----------
   Cây trơ cành đứng dính một bên, mỗi món quà đi qua giữa màn hình thì một chùm trên cây nở bung. Hết quà, cây nở trọn và bước ra giữa.
   Nụ hoa trên cành là nút nhảy tới từng món quà, chạm vào cây thì cây rung, hoa rụng. */

/* Tranh cây rộng 1000 × 913, mọi toạ độ dưới đây tính theo khung ấy */
const W = 1000;
const H = 913;
const FORK = [480, 530]; // chỗ thân cây chia cành
const TIPS = [[96, 412], [212, 204], [340, 168], [381, 196], [540, 235], [602, 170], [689, 192], [857, 303]]; // đầu cành, từ trái sang

/** Đầu cành dành cho món quà thứ i. Nhiều quà hơn cành thì xen vào giữa hai đầu cành. */
function tip(i: number) {
  const t = gifts.length > 1 ? (i * (TIPS.length - 1)) / (gifts.length - 1) : 4;
  if (gifts.length <= TIPS.length) return TIPS[Math.round(t)];
  const [a, b] = [TIPS[Math.floor(t)], TIPS[Math.ceil(t)]];
  return a.map((n, k) => n + (b[k] - n) * (t % 1));
}

const angle = ([x, y]: number[]) => Math.atan2(FORK[1] - y, x - FORK[0]);

/** Phần tán của mỗi món quà: hình quạt xoè từ chỗ chia cành, hai mép lượn như viền cánh hoa để lúc mới nở nửa cây không lộ vết cắt thẳng. */
const CLUMPS = gifts.map((_, i) => {
  const at = angle(tip(i));
  const from = i ? (at + angle(tip(i - 1))) / 2 + 0.07 : Math.PI * 1.1;
  const to = i < gifts.length - 1 ? (at + angle(tip(i + 1))) / 2 - 0.07 : -0.3;
  const pts: string[] = [];
  const add = (a: number, r: number, out: number) => {
    const x = FORK[0] + Math.cos(a) * r + Math.sin(a) * out;
    const y = FORK[1] - Math.sin(a) * r + Math.cos(a) * out;
    const low = x > 385 && x < 540 ? 366 : 399 + 8 * Math.abs(Math.sin(x / 11)); // dưới mức này là tua lá, có lớp riêng
    pts.push(`${((x / W) * 100).toFixed(1)}% ${((Math.min(y, low) / H) * 100).toFixed(1)}%`);
  };
  const wave = (r: number) => 24 * Math.abs(Math.sin(r / 19)) + 16 * Math.sin(r / 47 + i);
  for (let r = 60; r < 800; r += 12) add(from, r, -wave(r));
  for (let a = from; a > to; a -= 0.2) add(a, 900, 0);
  for (let r = 800; r > 60; r -= 12) add(to, r, wave(r));
  const [x, y] = tip(i);
  return { clipPath: `polygon(${pts.join()})`, transformOrigin: `${x / 10}% ${(y / H) * 100}%` };
});

const PETAL = 'M0 0C-2-7-12-13-11-22-10-29-4-30-1-26 1-31 9-30 11-23 12-14 2-8 0 0Z';
const photos = gifts.map((g) => ({ roll: 0, label: `${g.who}: ${g.worth}`, img: g.img }));

export function Tree() {
  const [now, setNow] = useState(-1); // món quà vừa đi qua giữa màn hình; bằng gifts.length là đã hết quà
  const seen = useRef(-1);
  const listRef = useRef<HTMLOListElement>(null);
  const budsRef = useRef<HTMLElement>(null);
  const [stageRef, on] = useVisible<HTMLDivElement>(0);
  const tailRef = useScrollProgress<HTMLDivElement>(
    'pass',
    (p) => stageRef.current?.style.setProperty('--end', p.toFixed(4)),
    false,
  );

  useEffect(() => {
    if (!listRef.current || !tailRef.current) return;
    const items = [...listRef.current.children, tailRef.current];
    const past = items.map(() => false);
    const io = new IntersectionObserver(
      (list) => {
        for (const e of list) past[items.indexOf(e.target)] = e.isIntersecting || e.boundingClientRect.top < 0;
        setNow(past.lastIndexOf(true));
      },
      { rootMargin: '0px 0px -42% 0px' },
    );
    for (const el of items) io.observe(el);
    return () => io.disconnect();
  }, [tailRef]);

  // Chùm nào vừa nở thì tung hoa ở chùm ấy; cây nở trọn thì tung ở mọi chùm
  useEffect(() => {
    const before = seen.current;
    seen.current = now;
    const buds = budsRef.current?.children;
    if (!on || !buds || now <= before) return;
    for (const b of now < gifts.length ? [buds[now]] : buds) {
      const r = b.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, now < gifts.length ? 22 : 12);
    }
  }, [now, on]);

  const shake = (e: MouseEvent<HTMLElement>) => {
    if (prefersReducedMotion()) return;
    e.currentTarget.animate(
      [0, 1.5, -1.2, 0.8, -0.4, 0].map((d) => ({ transform: `rotate(${d}deg)` })),
      { duration: 900, easing: 'ease-out' },
    );
    burst(e.clientX, e.clientY, 8 + Math.max(0, now + 1) * 4); // cây càng nở thì rụng càng nhiều
  };
  const go = (i: number) => {
    const li = listRef.current?.children[i];
    li?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
    li?.querySelector('button')?.focus({ preventScroll: true });
  };
  const full = now >= gifts.length;

  return (
    <section id="ap-vang" className={`tr${on ? ' is-on' : ''}${full ? ' is-full' : ''}`}>
      <Edge color="var(--ap-wall)" />
      <div className="tr__intro">
        <h2>{s.dong_hanh.heading}</h2>
        <Paras text={s.dong_hanh.body} />
      </div>

      <div ref={stageRef} className="tr__stage">
        <img className="tr__cloud" src={art('may.webp')} alt="" />
        <img className="tr__cloud tr__cloud--xa" src={art('may.webp')} alt="" />
        <div className="tr__tree">
          <div className="tr__shake" onClick={shake}>
            <img src={art('cay-than.webp')} alt="Cây phượng, mỗi món quà nở một chùm hoa" width={W} height={H} draggable={false} />
            <div className="tr__crown">
              <img className="tr__fronds" src={art('cay-tan.webp')} alt="" width={W} height={H} draggable={false} />
              {CLUMPS.map((c, i) => (
                <img
                  key={i}
                  className={`tr__clump${i <= now ? ' is-open' : ''}`}
                  style={c}
                  src={art('cay-tan.webp')}
                  alt=""
                  width={W}
                  height={H}
                  draggable={false}
                />
              ))}
              <nav ref={budsRef} aria-label="Các món quà trên cây" onClick={(e) => e.stopPropagation()}>
                {gifts.map((g, i) => {
                  const [x, y] = tip(i);
                  return (
                    <button
                      key={i}
                      type="button"
                      className={`tr__bud${i <= now ? ' is-open' : ''}${i === now ? ' is-now' : ''}`}
                      style={{ left: `${x / 10}%`, top: `${(y / H) * 100}%`, '--x': x / 10 } as CSSProperties}
                      aria-current={i === now || undefined}
                      onClick={() => go(i)}
                    >
                      <svg viewBox="-32 -32 64 64" aria-hidden="true">
                        {[0, 72, 144, 216, 288].map((a) => (
                          <g key={a} transform={`rotate(${a})`}>
                            <path d={PETAL} />
                          </g>
                        ))}
                        <circle r="5" />
                      </svg>
                      <span>{g.who}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>
          <p className="tr__hint">{full ? 'Chạm vào cây cho hoa rụng' : 'Chạm vào nụ hoa để tới từng món quà'}</p>
        </div>
      </div>
      <div className="tr__grass" aria-hidden="true" />

      <div className="tr__book">
        <h3>Sổ vàng</h3>
        <ol ref={listRef}>
          {gifts.map((g, i) => {
            const [, num, unit] = g.worth.match(/^(\d[\d.,]*)\s*(.*)$/) ?? [null, '', g.worth];
            return (
              <li key={i} className={`tr__gift${i <= now ? ' is-in' : ''}`}>
                <h4>{g.who}</h4>
                <p className="tr__worth">
                  <span>
                    {num && <b>{num} </b>}
                    {unit}
                  </span>
                </p>
                <p className="tr__what">{g.what}</p>
                <button
                  type="button"
                  className="tr__photo ap-print"
                  aria-label={`Xem ảnh lớn: ${g.who}`}
                  onClick={(e) => showPhoto(photos, i, e.currentTarget)}
                >
                  <img src={g.img} alt="" width={900} height={600} loading="lazy" decoding="async" />
                </button>
              </li>
            );
          })}
        </ol>
      </div>
      <div ref={tailRef} className="tr__tail" />
    </section>
  );
}
