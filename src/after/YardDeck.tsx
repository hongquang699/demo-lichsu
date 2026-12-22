import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { flushSync } from 'react-dom';
import { prefersReducedMotion } from '../history/hooks';
import { Chevron } from '../history/Ornament';
import { type Photo } from './content';
import { showPhoto } from './Lightbox';

/* ---------- Chồng ảnh vuốt tay (màn hình hẹp) ----------
   Vuốt ngang thì tấm trên cùng bay ra rồi luồn xuống cuối chồng. Vuốt dọc vẫn cuộn trang. */

const away = (dir: number) => `translateX(${dir * 115}vw) rotate(${dir * 16}deg)`;

export function YardDeck({ photos, beat }: { photos: Photo[]; beat: number }) {
  const n = photos.length;
  const [cur, setCur] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; dx: number; t: number } | null>(null);
  const swiped = useRef(false);
  const busy = useRef(false);

  const card = (i: number) => ref.current?.children[(i + n) % n] as HTMLElement;

  /** `dir`: tấm trên cùng bay về bên nào (-1 trái, 1 phải). */
  const next = (dir: number) => {
    if (busy.current) return;
    const el = card(cur);
    const turn = () => flushSync(() => setCur((c) => (c + 1) % n));
    if (prefersReducedMotion()) return turn();
    busy.current = true;
    el.animate([{ transform: getComputedStyle(el).transform }, { transform: away(dir) }], { duration: 230, easing: 'ease-in' }).onfinish = () => {
      el.style.transform = '';
      turn();
      busy.current = false;
      el.animate([{ transform: away(dir) }, {}], { duration: 380, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
    };
  };
  const prev = () => {
    if (busy.current) return;
    flushSync(() => setCur((c) => (c + n - 1) % n));
    if (!prefersReducedMotion())
      card(cur - 1).animate([{ transform: away(-1) }, {}], { duration: 420, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
  };

  // Đánh trống: cả chồng nảy tung lên rồi rơi về
  useEffect(() => {
    if (!beat || prefersReducedMotion()) return;
    Array.from(ref.current?.children ?? []).forEach((el, i) => {
      const side = i % 2 ? 1 : -1;
      el.animate(
        [{}, { transform: `translate(${side * (12 + ((i * 17) % 30))}vw, ${-14 - ((i * 23) % 26)}vw) rotate(${side * (8 + ((i * 7) % 18))}deg)`, offset: 0.4 }, {}],
        { duration: 900, delay: (i % 4) * 30, easing: 'cubic-bezier(0.3, 0.9, 0.4, 1)' },
      );
    });
  }, [beat]);

  const down = (e: PointerEvent<HTMLElement>) => {
    if (busy.current) return;
    swiped.current = false;
    drag.current = { x: e.clientX, dx: 0, t: e.timeStamp };
  };
  const move = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d) return;
    d.dx = e.clientX - d.x;
    if (!swiped.current) {
      if (Math.abs(d.dx) < 6) return;
      swiped.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      e.currentTarget.classList.add('is-held');
    }
    e.currentTarget.style.transform = `translateX(${d.dx}px) rotate(${d.dx * 0.05}deg)`;
  };
  const up = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    drag.current = null;
    if (!d || !swiped.current) return;
    e.currentTarget.classList.remove('is-held');
    const fast = Math.abs(d.dx) / (e.timeStamp - d.t) > 0.4;
    if (e.type === 'pointerup' && (Math.abs(d.dx) > 80 || (fast && Math.abs(d.dx) > 24))) next(Math.sign(d.dx));
    else e.currentTarget.style.transform = '';
  };

  return (
    <div className="yd__deck">
      <div ref={ref} className="yd__pile">
        {photos.map((f, i) => {
          const k = (i - cur + n) % n;
          return (
            <figure
              key={f.img}
              className="ap-print yd__card"
              style={{ '--k': Math.min(k, 4), '--r': ((i * 5) % 7) - 3, zIndex: n - k } as CSSProperties}
              aria-hidden={k > 0}
              onPointerDown={down}
              onPointerMove={move}
              onPointerUp={up}
              onPointerCancel={up}
              onClick={(e) => {
                if (!swiped.current) showPhoto(photos, i, e.currentTarget);
                swiped.current = false;
              }}
            >
              <button type="button" tabIndex={k ? -1 : 0} aria-label={`Xem ảnh lớn: ${f.label}`}>
                <img src={f.img} alt="" width={900} height={600} loading="lazy" decoding="async" draggable={false} />
              </button>
              <figcaption>{f.label}</figcaption>
            </figure>
          );
        })}
      </div>
      <div className="yd__turn">
        <button type="button" className="ap-btn" onClick={prev} aria-label="Tấm trước">
          <Chevron dir="left" />
        </button>
        <span aria-live="polite">
          {cur + 1} / {n}
          <span className="ap-sr">, {photos[cur].label}</span>
        </span>
        <button type="button" className="ap-btn" onClick={() => next(-1)} aria-label="Tấm sau">
          <Chevron dir="right" />
        </button>
      </div>
    </div>
  );
}
