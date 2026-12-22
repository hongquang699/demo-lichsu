import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { prefersReducedMotion } from '../history/hooks';
import { Chevron } from '../history/Ornament';
import { type Photo } from './content';

/* ---------- Xem ảnh lớn ----------
   Cảnh nào cũng gọi `showPhoto(ảnh, thứ tự, phần tử vừa bấm)`: tấm ảnh phóng từ chỗ đang nằm ra giữa màn hình. */

interface Shown {
  list: Photo[];
  i: number;
  from?: DOMRect;
}
let show: (s: Shown) => void = () => {};
export const showPhoto = (list: Photo[], i: number, from?: Element | null) =>
  show({ list, i, from: from?.getBoundingClientRect() });

export function Lightbox() {
  const ref = useRef<HTMLDialogElement>(null);
  const figRef = useRef<HTMLElement>(null);
  const [shown, setShown] = useState<Shown | null>(null);
  const x0 = useRef<number | null>(null);

  useEffect(() => {
    show = setShown;
    return () => {
      show = () => {};
    };
  }, []);

  useEffect(() => {
    const box = ref.current;
    const fig = figRef.current;
    if (!shown || !box || !fig) return;
    if (!box.open) box.showModal();
    if (prefersReducedMotion()) return;
    const to = fig.getBoundingClientRect();
    const f = shown.from;
    fig.animate(
      f
        ? [
            {
              transform: `translate(${f.left + f.width / 2 - to.left - to.width / 2}px, ${f.top + f.height / 2 - to.top - to.height / 2}px) scale(${f.width / to.width}) rotate(-3deg)`,
            },
            { transform: 'none' },
          ]
        : [
            { transform: 'translateX(24px) rotate(1.5deg)', opacity: 0 },
            { transform: 'none', opacity: 1 },
          ],
      { duration: f ? 520 : 280, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
    );
  }, [shown]);

  const step = (d: number) =>
    setShown((s) => s && { list: s.list, i: (s.i + d + s.list.length) % s.list.length });
  const up = (e: PointerEvent) => {
    const d = x0.current === null ? 0 : e.clientX - x0.current;
    x0.current = null;
    if (Math.abs(d) > 50) step(d < 0 ? 1 : -1);
  };
  const photo = shown?.list[shown.i];

  return (
    <dialog
      ref={ref}
      className="ap-box"
      aria-label="Xem ảnh lớn"
      onClose={() => setShown(null)}
      onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') step(1);
        if (e.key === 'ArrowLeft') step(-1);
      }}
    >
      {photo && shown && (
        <>
          <figure
            ref={figRef}
            className="ap-print"
            onPointerDown={(e) => (x0.current = e.clientX)}
            onPointerUp={up}
            onPointerCancel={() => (x0.current = null)}
          >
            <img src={photo.img} alt="" width={900} height={600} draggable={false} />
            <figcaption aria-live="polite">{photo.label}</figcaption>
          </figure>
          <div className="ap-box__nav">
            <button type="button" onClick={() => step(-1)} aria-label="Ảnh trước">
              <Chevron dir="left" />
            </button>
            <span>
              {shown.i + 1} / {shown.list.length}
            </span>
            <button type="button" onClick={() => step(1)} aria-label="Ảnh sau">
              <Chevron dir="right" />
            </button>
            <button type="button" onClick={() => ref.current?.close()}>
              Đóng
            </button>
          </div>
        </>
      )}
    </dialog>
  );
}
