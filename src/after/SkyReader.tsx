import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { prefersReducedMotion } from '../history/hooks';
import { pages, type Page } from './content';
import { burst } from './Petals';

/* ---------- Khu đọc truyện: chòm sao Bông Phượng ----------
   Sao xếp theo đường viền bông hoa năm cánh, trang nào đọc rồi thì nét khắc nối tới sao ấy. Nối đủ thì hoa nở.
   Đổi trang như in lại từ ván: tấm ván đỏ trượt vào che tranh cũ, ép xuống, trượt đi để lại tranh mới. */

const N = pages.length;
const R = 88;
/** Điểm trên viền hoa, `t` chạy 0 → 1 hết một vòng, bắt đầu từ đỉnh cánh trên cùng. */
const rim = (t: number) => {
  const a = t * Math.PI * 2;
  const r = R * (0.44 + 0.56 * Math.abs(Math.cos(a * 2.5)) ** 0.6);
  return [Math.sin(a) * r, -Math.cos(a) * r];
};
/** Nét nối đi men theo viền hoa, nên bao nhiêu trang thì hình cuối cùng vẫn là bông hoa.
    shortcut: quá chừng 14 trang thì vùng bấm của các sao chồng nhau trên điện thoại, khi ấy nên tách mỗi truyện một bông. */
const trace = (from: number, to: number) =>
  'M' +
  Array.from({ length: 17 }, (_, k) => rim(from + ((to - from) * k) / 16).map((n) => n.toFixed(2)).join(' ')).join('L');

/** Cánh hoa trên cùng: men theo viền hoa nhưng lọt vào trong một chút, mép gợn sóng. Bốn cánh kia là nó xoay đi. */
const PETAL =
  'M0 0Q' +
  Array.from({ length: 45 }, (_, k) => {
    const u = k / 44 - 0.5;
    const [x, y] = rim(u * 0.186);
    const f = 0.95 + 0.022 * Math.sin(k * 1.9) + 0.012 * Math.sin(k * 0.8);
    return `${(x * f).toFixed(1)} ${(y * f).toFixed(1)}`;
  }).join('L').replace(/^(\S+) (\S+)L/, '-6-14 $1 $2L') +
  'Q6-14 0 0Z';
/** Vết đục toả từ cuống ra mép, mỗi vết là một nét thon hai đầu: [góc, bắt đầu, kết thúc, bề dày] */
const CUTS = [
  [-27, 44, 62, 1], [-22, 26, 50, 1.3], [-20, 58, 72, 1.1], [-15, 40, 78, 1.5], [-10, 20, 44, 1.2], [-9, 54, 74, 1.2], [-4, 34, 80, 1.6],
  [1, 16, 40, 1.2], [3, 50, 72, 1.2], [8, 28, 64, 1.5], [11, 70, 80, 1], [14, 42, 60, 1.2], [18, 24, 48, 1.2], [20, 56, 76, 1.3], [26, 40, 64, 1.1],
]
  .map(([deg, r1, r2, w]) => {
    const at = (r: number, side: number) => {
      const a = (deg * Math.PI) / 180;
      return `${(Math.sin(a) * r + Math.cos(a) * side).toFixed(1)} ${(-Math.cos(a) * r + Math.sin(a) * side).toFixed(1)}`;
    };
    return `M${at(r1, 0)}L${at((r1 + r2) / 2, w / 2)} ${at(r2, 0)} ${at((r1 + r2) / 2, -w / 2)}Z`;
  })
  .join('');

const STARS = pages.map((_, i) => rim(i / N));
const LINES = pages.map((_, i) => trace(i / N, (i + 1) / N));
const CHART = LINES.join('');

function Story({ page, i }: { page: Page; i: number }) {
  return (
    <>
      {page.head && (
        <h3>
          {page.name} <span>{page.klass}</span>
        </h3>
      )}
      <p className={page.head ? 'sk__first' : undefined}>
        <span className="ap-sr">
          Trang {i + 1} trên {N}.{' '}
        </span>
        {page.text}
      </p>
      {page.end && (
        <p className="sk__sign">
          {page.name}, {page.klass}
        </p>
      )}
    </>
  );
}

/** `on`: cảnh đang hiện trên màn hình. */
export function SkyReader({ on }: { on: boolean }) {
  const [{ i, from, n }, setTurn] = useState({ i: 0, from: 0, n: 0 }); // n: số lần đổi trang, làm key cho hoạt cảnh chạy lại
  const [read, setRead] = useState(() => new Set([0]));
  const done = read.size === N;
  const page = pages[i];
  const chartRef = useRef<HTMLOListElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const x0 = useRef<number | null>(null);

  const go = (to: number) => {
    if (to < 0 || to >= N || to === i) return;
    setTurn({ i: to, from: i, n: n + 1 });
    setRead((r) => new Set(r).add(to));
    // Đang đứng ở một ngôi sao thì tiêu điểm đi theo sang sao mới
    if (chartRef.current?.contains(document.activeElement))
      chartRef.current.querySelectorAll('button')[to].focus({ preventScroll: true });
  };
  const again = () => {
    go(0);
    setRead(new Set([0]));
  };

  useEffect(() => {
    if (on && i + 1 < N) new Image().src = pages[i + 1].img;
  }, [on, i]);

  // Ván ép xuống thì tờ giấy nhún theo
  useEffect(() => {
    if (!n || prefersReducedMotion()) return;
    sheetRef.current?.animate(
      [
        { transform: 'none', offset: 0.36 },
        { transform: 'translateY(7px) rotate(0.5deg)', offset: 0.48 },
        { transform: 'none', offset: 0.75 },
      ],
      { duration: 900, easing: 'ease-out' },
    );
  }, [n]);

  const bloom = (count: number) => {
    const r = chartRef.current?.getBoundingClientRect();
    if (r && r.bottom > 0 && r.top < window.innerHeight) burst(r.left + r.width / 2, r.top + r.height / 2, count, 1.9);
  };
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(bloom, 1500, 70); // đợi nét cuối khép lại, cánh hoa trong sky.css cũng bung ra lúc này
    return () => clearTimeout(t);
  }, [done]);

  const keys = (e: KeyboardEvent) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    go(i + d);
  };

  // Vuốt ngang: tờ giấy đi theo ngón tay một đoạn. Chuột thì để dành cho việc bôi chữ.
  const move = (e: PointerEvent) => {
    if (x0.current === null || !sheetRef.current) return;
    const d = e.clientX - x0.current;
    sheetRef.current.style.transform = `translateX(${d * 0.35}px) rotate(${d * 0.008}deg)`;
  };
  const drop = (e: PointerEvent) => {
    const sheet = sheetRef.current;
    if (x0.current === null || !sheet) return;
    const d = e.clientX - x0.current;
    x0.current = null;
    if (!prefersReducedMotion())
      sheet.animate([{ transform: sheet.style.transform || 'none' }, { transform: 'none' }], { duration: 320, easing: 'ease-out' });
    sheet.style.transform = '';
    if (e.type === 'pointerup' && Math.abs(d) > 45) go(i + (d < 0 ? 1 : -1));
  };

  return (
    <div className={`sk__read${done ? ' is-done' : ''}`} role="group" aria-label="Đọc truyện" onKeyDown={keys}>
      <div className="sk__chart">
        <svg className="sk__bloom" viewBox="-100 -100 200 200" aria-hidden="true" onClick={() => done && bloom(26)}>
          {[1, 4, 2, 3, 0].map((k) => (
            <g key={k} transform={`rotate(${k * 72})`}>
              <g className="sk__petal" style={{ '--k': k } as CSSProperties}>
                <path d={PETAL} />
                <path className="sk__cuts" d={CUTS} />
              </g>
            </g>
          ))}
          <g className="sk__petal sk__stamens" style={{ '--k': 5 } as CSSProperties}>
            {Array.from({ length: 10 }, (_, k) => (
              <g key={k} transform={`rotate(${k * 36 + 18}) scale(1 ${k % 2 ? 1 : 0.8})`}>
                <path d="M0 0Q5-16 0-31" />
                <circle cy="-32" r="2.4" />
              </g>
            ))}
          </g>
        </svg>
        <svg className="sk__lines" viewBox="-100 -100 200 200" aria-hidden="true">
          <path className="sk__dots" d={CHART} />
          {LINES.map((d, k) => {
            const cut = k === N - 1 ? done : read.has(k) && read.has(k + 1); // nét cuối khép vòng về sao đầu
            return <path key={k} d={d} pathLength={1} className={cut ? 'is-cut' : undefined} />;
          })}
        </svg>
        {done && (
          <div className="sk__shower" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </div>
        )}
        <p className="sk__hint" aria-hidden="true">
          Chạm vào sao để đọc tiếp
        </p>
        <ol ref={chartRef} aria-label="Các trang truyện">
          {STARS.map(([x, y], k) => (
            <li key={k} style={{ left: `${50 + x / 2}%`, top: `${50 + y / 2}%` }}>
              <button
                type="button"
                className={`sk__star${k === i ? ' is-now' : read.has(k) ? ' is-read' : ''}`}
                aria-label={`Trang ${k + 1}${read.has(k) ? ', đã đọc' : ''}`}
                aria-current={k === i ? 'page' : undefined}
                onClick={() => go(k)}
              >
                <svg viewBox="-12 -12 24 24" aria-hidden="true" style={{ '--d': `${-k * 0.37}s` } as CSSProperties}>
                  {k === i && <path className="sk__rays" d="M0-9 1.4-1.4 9 0 1.4 1.4 0 9-1.4 1.4-9 0-1.4-1.4Z" transform="rotate(45)" />}
                  <path d="M0-12 2.6-2.6 12 0 2.6 2.6 0 12-2.6 2.6-12 0-2.6-2.6Z" />
                </svg>
              </button>
            </li>
          ))}
        </ol>
      </div>

      <div
        ref={sheetRef}
        className="sk__sheet"
        onPointerDown={(e) => e.pointerType !== 'mouse' && e.isPrimary && (x0.current = e.clientX)}
        onPointerMove={move}
        onPointerUp={drop}
        onPointerCancel={drop}
      >
        <div className="sk__print">
          <img key={page.img} src={page.img} alt="" width={1000} height={750} loading="lazy" decoding="async" draggable={false} />
          {n > 0 && (
            <div key={n} className="sk__press" style={{ '--d': i > from ? 1 : -1 } as CSSProperties} aria-hidden="true">
              <img src={pages[from].img} alt="" width={1000} height={750} draggable={false} />
              <div className="sk__block">
                <svg viewBox="-100 -100 200 200">
                  {[0, 1, 2, 3, 4].map((k) => (
                    <g key={k} transform={`rotate(${k * 72})`}>
                      <path d={PETAL} />
                      <path className="sk__cuts" d={CUTS} />
                    </g>
                  ))}
                </svg>
              </div>
            </div>
          )}
        </div>
        {/* Mọi trang xếp chồng một ô, trang dài nhất giữ chiều cao: đổi trang tờ giấy không co giãn */}
        <div className="sk__text">
          {pages.map((p, k) => (
            <div key={k} className="sk__ghost" aria-hidden="true">
              <Story page={p} i={k} />
            </div>
          ))}
          <div aria-live="polite">
            <div key={n} className="sk__now">
              <Story page={page} i={i} />
            </div>
          </div>
        </div>
        <div className="sk__nav">
          {/* aria-disabled thay cho disabled: nút tắt hẳn thì mất tiêu điểm, phím mũi tên hết tác dụng */}
          <button type="button" className="ap-btn sk__prev" aria-disabled={i === 0} onClick={() => go(i - 1)}>
            Trang trước
          </button>
          <span aria-hidden="true">
            {i + 1} / {N}
          </span>
          <button type="button" className="ap-btn" onClick={() => (i === N - 1 ? again() : go(i + 1))}>
            {i === N - 1 ? 'Đọc lại' : 'Trang sau'}
          </button>
        </div>
      </div>
    </div>
  );
}
