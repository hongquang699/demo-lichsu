import { useRef, type CSSProperties } from 'react';
import { useVisible } from '../history/hooks';
import { film, gifts, links, pages, sections as s } from './content';
import { FilmRoll } from './FilmRoll';
import { Gifts } from './Gifts';
import { Panel } from './Panel';
import { Paras } from './Paras';
import { Fleuron } from '../history/Ornament';
import { DawnScene, DayScene, NightScene, SpreadScene } from './Scenes';
import { art, LITE } from './shared';
import { StoryBook } from './StoryBook';
import { useAutoScroll } from './useAutoScroll';
import { useFilmScroll } from './useFilmScroll';
import './after.css';

/* ---------- Trang "After Phan" ----------
   Chữ lấy từ after-phan.json, ảnh trên Vercel Blob, xem content.ts. */

const COUPLET = ['Khi ta ở chỉ là nơi đất ở', 'Khi ta đi đất bỗng hoá tâm hồn'];

/** Cánh phượng rơi ở màn mở đầu: [vị trí ngang %, trễ giây, thời gian rơi giây, cỡ px] */
const PETALS = [
  [12, 0, 13, 13],
  [24, 5, 16, 10],
  [33, 9, 12, 14],
  [46, 2, 17, 9],
  [58, 7, 14, 12],
  [67, 11, 15, 10],
  [76, 4, 12, 14],
  [88, 8, 16, 11],
];

export function AfterPhan() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [heroRef, heroOn] = useVisible<HTMLElement>(0);
  const [gateRef, gateOn] = useVisible<HTMLElement>(0);
  const [spreadRef, spreadOn] = useVisible<HTMLDivElement>(0);
  const atEnd = useFilmScroll(rootRef); // cuộn tới cuối trang thì cất nút cuộn đi
  const [auto, setAuto] = useAutoScroll();

  return (
    <div ref={rootRef} className="ap">
      <header ref={heroRef} className={`ap-hero${heroOn ? ' is-on' : ''}`}>
        <picture>
          <source media="(max-aspect-ratio: 1/1)" srcSet={art('san-phuong-doc.webp')} />
          <img className="ap-hero__art" src={art('san-phuong-nen.webp')} alt="" />
        </picture>
        {['trai', 'phai'].map((side) => (
          <picture key={side}>
            <source media="(max-aspect-ratio: 1/1)" srcSet={art(`san-phuong-doc-tan-${side}.webp`)} />
            <img className={`ap-hero__tree ap-hero__tree--${side}`} src={art(`san-phuong-tan-${side}.webp`)} alt="" />
          </picture>
        ))}
        {!LITE && (
          <div className="ap-petals" aria-hidden="true">
            {PETALS.map(([x, delay, dur, size], i) => (
              <i
                key={i}
                style={
                  { left: `${x}%`, width: size, animationDelay: `${delay}s`, animationDuration: `${dur}s` } as CSSProperties
                }
              />
            ))}
          </div>
        )}
        <div className="ap-hero__head">
          <h1>After Phan</h1>
          <p>{s.mo_dau.heading}</p>
        </div>
      </header>

      {/* Nút cố định góc dưới bên phải: tạm dừng / xem tiếp */}
      <button
        type="button"
        className={`ap-scroll${atEnd ? ' is-hidden' : ''}`}
        onClick={() => setAuto(!auto)}
        tabIndex={atEnd ? -1 : undefined}
      >
        {/* Chỉ hiện biểu tượng, chữ dành cho trình đọc màn hình */}
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d={auto ? 'M3 2h3.5v12H3zM9.5 2H13v12H9.5z' : 'M3 1.5 14 8 3 14.5z'} fill="currentColor" />
        </svg>
        <span className="ap-sr">{auto ? 'Tạm dừng' : 'Xem tiếp'}</span>
      </button>

      <p className="ap-open">{s.mo_dau.body}</p>

      <FilmRoll frames={film[0]} />

      {/* Cổng: hai cuộn thư câu đối hai bên lời mở */}
      <section ref={gateRef} className={`ap-gate${gateOn ? ' is-on' : ''}`}>
        <DayScene />
        <Panel line={COUPLET[0]} side="left" onGrab={() => setAuto(false)} />
        <Panel line={COUPLET[1]} side="right" onGrab={() => setAuto(false)} />
        <div className="ap-gate__text">
          <h2>{s.ket_noi.heading}</h2>
          <Paras text={s.ket_noi.body} />
          <ul>
            {links.map((l, i) => (
              <li key={i}>
                {l.url ? (
                  <a href={l.url} target="_blank" rel="noreferrer">
                    {l.text}
                  </a>
                ) : (
                  l.text
                )}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <FilmRoll from="right" frames={film[1]} />

      <div ref={spreadRef} className={spreadOn ? 'ap-spread is-on' : 'ap-spread'}>
        <SpreadScene />
        <img className="ap-spread__branch" src={art('canh-phuong-mo.webp')} alt="" width={1000} height={800} loading="lazy" />
        <section>
          <h2>{s.dong_hanh.heading}</h2>
          <Fleuron className="ap-spread__orn" />
          <Paras text={s.dong_hanh.body} />
        </section>
      </div>

      <Gifts gifts={gifts} fund={s.quy} />

      <FilmRoll reel="hop" frames={film[2]} />

      <section className="ap-night" aria-label="Những câu chuyện">
        <NightScene />
        <div className="ap-night__intro">
          {/* Chữ giữa hai dấu * thì tô vàng */}
          <h2>{s.cau_chuyen.heading.split('*').map((t, i) => (i % 2 ? <em key={i}>{t}</em> : t))}</h2>
          <div>
            <Paras text={s.cau_chuyen.body} />
          </div>
        </div>
        <StoryBook pages={pages} />
      </section>

      <footer className="ap-close">
        <DawnScene />
        <p className="ap-close__big">{s.loi_ket.heading}</p>
        <Paras text={s.loi_ket.body} />
        <p className="ap-close__by">Nguyễn Thị Yến Nhi – C1K49</p>
      </footer>
    </div>
  );
}
