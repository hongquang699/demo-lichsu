import { Chevron } from '../history/Ornament';
import { Edges, Leaf, Left, PageShapes, Right } from './BookPages';
import { type Page } from './content';
import { useBookTurn } from './useBookTurn';

/* ---------- Cuốn sách câu chuyện ----------
   Sách bìa cứng: trang trái dán ảnh, trang phải là lời kể. `at` là số tờ đã lật: 0 = sách đang đóng.
   Màn hình hẹp chỉ hiện một trang, ảnh và lời nằm chung. */

export function StoryBook({ pages }: { pages: Page[] }) {
  const { single, at, turn, segs, viewRef, bookRef, go, grab } = useBookTurn(pages);
  const last = pages.length;
  const l = turn ?? at; // trang nằm dưới, bên trái
  const r = turn === null ? at : turn + 1; // trang nằm dưới, bên phải

  return (
    <>
      <PageShapes />
      <div ref={viewRef} className={`bk${single ? ' bk--single' : ''}`}>
        <div ref={bookRef} className="bk-book">
          <div className="bk-board bk-board--right" />
          {l > 0 && (
            <div className="bk-side bk-side--left">
              <div className="bk-board" />
              <div className="bk-sheet">
                <Edges sheets={l - 1} dir={-1} />
                <Left pages={pages} k={l} single={single} />
                {turn !== null && <i />}
              </div>
            </div>
          )}
          <div className={`bk-side bk-side--right${r === 0 ? ' is-cover' : ''}`}>
            <div className="bk-sheet">
              {r > 0 && <Edges sheets={last - r} dir={1} />}
              <Right pages={pages} k={r} single={single} />
              {turn !== null && <i />}
            </div>
          </div>
          {/* Dàn chữ trang đầu từ lúc tải trang, để sách tự mở giữa lúc đang cuộn thì không khựng */}
          {at === 0 && turn === null && (
            <div className="bk-side bk-side--right is-cover bk-warm" aria-hidden="true">
              <Right pages={pages} k={1} single={single} />
            </div>
          )}
          {at + (turn ?? 0) > 0 && <div className="bk-ribbon" />}
          {turn !== null && (
            <div className={`bk-leaf${turn === 0 ? ' bk-leaf--cover' : ''}`} aria-hidden="true">
              <Leaf
                segs={turn === 0 ? 1 : segs}
                front={<Right pages={pages} k={turn} single={single} />}
                back={<Left pages={pages} k={turn + 1} single={single} />}
              />
            </div>
          )}
          {at > 0 && <div className="bk-grab bk-grab--prev" {...grab(-1)} />}
          {at < last && <div className="bk-grab bk-grab--next" {...grab(1)} />}
        </div>
      </div>
      <div className="ap-book__nav">
        <button type="button" onClick={() => go(-1)} disabled={at === 0}>
          <Chevron dir="left" /> Trang trước
        </button>
        <span aria-live="polite">{at === 0 ? 'Bìa sách' : `${at} / ${last}`}</span>
        <button type="button" onClick={() => go(1)} disabled={at === last}>
          {at === 0 ? 'Mở sách' : 'Trang sau'} <Chevron dir="right" />
        </button>
      </div>
    </>
  );
}
