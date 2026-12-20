import { type ReactNode } from 'react';
import { type Page } from './content';
import { art } from './shared';

const LAP = 1.5; // mỗi dải chờm sang dải kế mấy px để không hở khe (khớp với .bk-face)

/* ----- Nội dung trang ----- */

function Photo({ img }: { img: string }) {
  return (
    <div className="bk-photo">
      <img src={img} alt="" width={1000} height={750} decoding="sync" draggable={false} />
    </div>
  );
}

function Words({ page: s }: { page: Page }) {
  return (
    <div className="bk-words">
      {s.head && <h2>{s.name}</h2>}
      <p>{s.text}</p>
      {s.end && (
        <p className="bk-words__who">
          {s.name}, {s.klass}
        </p>
      )}
    </div>
  );
}

function Cover() {
  return (
    <div className="bk-cover">
      <img src={art('canh-phuong.webp')} alt="" draggable={false} />
      <p className="bk-cover__title">After Phan</p>
      <p>Những câu chuyện của tuổi học trò</p>
    </div>
  );
}

interface SideProps {
  pages: Page[];
  k: number;
  single: boolean;
}

/** Mặt bên trái sau khi lật `k` tờ. */
export function Left({ pages, k, single }: SideProps) {
  return (
    <div className="bk-page bk-page--left">
      {!single && (
        <>
          <Photo img={pages[k - 1].img} />
          <span className="bk-num">{k * 2}</span>
        </>
      )}
    </div>
  );
}

/** Mặt bên phải sau khi lật `k` tờ. */
export function Right({ pages, k, single }: SideProps) {
  if (k === 0) return <Cover />;
  return (
    <div className="bk-page bk-page--right">
      {single && <Photo img={pages[k - 1].img} />}
      <Words page={pages[k - 1]} />
      <span className="bk-num">{single ? k : k * 2 + 1}</span>
    </div>
  );
}

/** Dáng tờ giấy nằm trên sách mở: võng xuống ở gáy, phồng lên rồi xuôi dần ra mép, góc hơi tròn. */
const PAGE_SHAPE =
  'M0 .03C.04 .008 .12 0 .24 .001C.5 .004 .8 .011 .975 .016Q.999 .017 .999 .04C.994 .3 1 .7 .996 .955Q.995 .981 .972 .981C.8 .977 .5 .971 .24 .969C.12 .969 .04 .98 0 1Z';

export function PageShapes() {
  return (
    <svg className="bk-shapes" aria-hidden="true">
      <clipPath id="bk-right" clipPathUnits="objectBoundingBox">
        <path d={PAGE_SHAPE} />
      </clipPath>
      <clipPath id="bk-left" clipPathUnits="objectBoundingBox">
        <path d={PAGE_SHAPE} transform="matrix(-1 0 0 1 1 0)" />
      </clipPath>
    </svg>
  );
}

/** Mép các tờ giấy còn lại, so le từng nét mảnh dưới trang. */
export function Edges({ sheets, dir }: { sheets: number; dir: 1 | -1 }) {
  return Array.from({ length: 4 + sheets }, (_, i, n = 4 + sheets - i) => (
    <b key={i} style={{ transform: `translate(${dir * n}px, ${n}px)`, background: n % 2 ? '#b48a50' : '#f1deb0' }} />
  ));
}

/* ----- Tờ đang lật: các dải lồng nhau, dải sau gắn vào mép dải trước nên cả tờ cong liền mạch ----- */

export function Leaf({ segs, front, back }: { segs: number; front: ReactNode; back: ReactNode }) {
  /** Một mặt của dải thứ `nth` tính từ mép trái trang. Hai lớp bóng vẽ sẵn, khi lật chỉ đổi độ mờ nên không phải vẽ lại. */
  const face = (page: ReactNode, nth: number, isBack: boolean) => {
    const box = {
      width: `calc((100% - ${LAP}px) * ${segs})`,
      left: `calc((100% - ${LAP}px) * ${-nth} + ${isBack ? LAP : 0}px)`,
    };
    const ramp = (from: string, to: string) =>
      `linear-gradient(90deg, ${from} ${(nth * 100) / segs}%, ${to} ${((nth + 1) * 100) / segs}%)`;
    return (
      <div className={`bk-face${isBack ? ' bk-face--back' : ''}`}>
        <div className="bk-face__in" style={box}>
          {page}
        </div>
        <i>
          <b className="bk-face__in" style={{ ...box, background: ramp('#1a2238', '#1a223800') }} />
        </i>
        <i>
          <b className="bk-face__in" style={{ ...box, background: ramp('#1a223800', '#1a2238') }} />
        </i>
      </div>
    );
  };
  const strip = (i: number): ReactNode =>
    i < segs && (
      <div className="bk-strip" style={{ width: i ? '100%' : `${50 / segs}%`, left: i ? '100%' : '50%' }}>
        {face(front, i, false)}
        {face(back, segs - 1 - i, true)}
        {strip(i + 1)}
      </div>
    );
  return <>{strip(0)}</>;
}
