import type { CSSProperties, ReactNode } from 'react';
import { useVisible } from '../history/hooks';
import { art } from './shared';

/* ---------- Chuyển động nền cho mảng vàng (ban ngày), mảng xanh (ban đêm) và phần kết (bình minh) ----------
   Chỉ dịch chuyển, phóng thu và đổi độ mờ. Nhóm nào ra khỏi màn hình thì dừng; đang cuộn nhanh hoặc lật trang sách
   cũng tạm dừng để nhường máy (xem styles/scene.css). */

const css = (v: Record<string, string | number>) => v as CSSProperties;

/** Mây: [cách mép trên % bề ngang tranh, bề ngang %, giây đi hết màn hình, đã đi được bao nhiêu phần] */
const CLOUDS = [
  [1.2, 14, 110, 0.3],
  [2.4, 17, 140, 0.66],
  [6.6, 8, 90, 0.52],
];

/** Mây quanh dải phim: một đám phía trên, hai đám phía dưới */
const FILM_CLOUDS = [
  [2, 11, 100, 0.3],
  [36.2, 14, 130, 0.62],
  [37.5, 9, 95, 0.18],
];

/** Chim trong đàn: [x, y theo % khung đàn, cỡ %, trễ giây] */
const BIRDS = [
  [0, 40, 30, 0],
  [34, 0, 38, 0.22],
  [64, 48, 28, 0.4],
];

/** Hoa rơi trong dải lề: [ngang % của dải, giây rơi, trễ giây, cỡ px] */
const PETALS = [
  [12, 21, 0, 13],
  [50, 26, 9, 10],
  [30, 24, 16, 12],
];

/** Sao nhấp nháy: [ngang %, cách mép trên % bề ngang tranh, cỡ px, trễ giây] */
const STARS = [
  [14, 11, 15, 0],
  [31, 7, 11, 1.7],
  [43, 11.5, 14, 3.1],
  [52, 4, 11, 0.9],
  [73, 10, 16, 2.4],
  [84, 12.5, 12, 4],
];

/** Đom đóm trên thảm cỏ: [ngang %, cách đáy % bề ngang tranh, trễ giây, giây bay] */
const FIREFLIES = [
  [5, 3, 0, 9],
  [13, 6, 3, 11],
  [21, 4, 6, 10],
  [30, 2, 1.5, 12],
  [68, 3, 4, 10],
  [77, 5.5, 0.8, 12],
  [86, 3, 5, 9],
  [95, 6, 2.2, 11],
];

/** Cửa sổ sáng đèn trong tranh dem-san (rộng 2000, cao 520): [x, y, rộng, cao] */
const WINDOWS = [
  [783, 239, 48, 34],
  [912, 239, 37, 38],
  [1052, 239, 35, 38],
  [982, 303, 36, 38],
  [784, 302, 48, 35],
];

/** Tán cây cắt rời khỏi tranh để đung đưa, tính theo px của tranh rộng 2000: [x, y, rộng, cao, chạc cây x, chạc cây y].
    Hai tán kề nhau lấy chồng lên nhau một ít để không hở. */
const GATE_TREES = [
  [0, 0, 240, 262, 80, 200],
  [205, 0, 215, 262, 305, 230],
  [395, 0, 209, 262, 505, 240],
  [1360, 0, 205, 262, 1490, 240],
  [1540, 0, 240, 262, 1685, 225],
  [1750, 0, 250, 262, 1955, 190],
];
const NIGHT_TREES = [
  [0, 0, 230, 350, 70, 250],
  [200, 0, 300, 350, 315, 300],
  [1530, 0, 250, 350, 1665, 290],
  [1750, 0, 250, 350, 1955, 260],
];

/** Một nhóm chuyển động, chỉ chạy khi đang hiện trên màn hình. */
function Layer({ place, children }: { place: 'top' | 'bottom' | 'left' | 'right' | 'film' | 'spread'; children: ReactNode }) {
  const [ref, on] = useVisible<HTMLDivElement>(0);
  return (
    <div ref={ref} className={`sc sc--${place}${on ? ' is-on' : ''}`} aria-hidden="true">
      {children}
    </div>
  );
}

/** Các tán cây trong tranh `src` rộng 2000, cao `h`. */
function Trees({ src, h, trees }: { src: string; h: number; trees: number[][] }) {
  return (
    <div className="sc-trees" style={{ aspectRatio: `2000 / ${h}` }}>
      {trees.map(([x, y, w, t, px, py], i) => (
        <i
          key={i}
          style={css({
            left: `${x / 20}%`,
            top: `${(y / h) * 100}%`,
            width: `${w / 20}%`,
            height: `${(t / h) * 100}%`,
            background: `url(${art(src)}) ${(x / (2000 - w)) * 100}% ${(y / (h - t)) * 100}% / ${(2000 / w) * 100}% auto`,
            transformOrigin: `${((px - x) / w) * 100}% ${((py - y) / t) * 100}%`,
            '--t': `${6.4 + (i % 3) * 1.1}s`,
            '--d': `${-i * 1.7}s`,
          })}
        />
      ))}
    </div>
  );
}

/** Tán phượng rủ từ mép trên ở hai góc. */
function Boughs({ src }: { src: string }) {
  return ['left', 'right'].map((side) => (
    <i key={side} className={`sc-bough sc-bough--${side}`} style={{ backgroundImage: `url(${art(src)})` }} />
  ));
}

/** Hoa rơi ở hai lề. Dải hẹp để không đè lên chữ và sách: đè lên thì trình duyệt phải ghép lại cả mảng mỗi khung hình. */
function Petals() {
  return (['left', 'right'] as const).map((side, k) => (
    <Layer key={side} place={side}>
      {PETALS.map(([x, dur, delay, size], i) => (
        <i
          key={i}
          className="sc-petal"
          style={css({ left: `${x}%`, width: size, '--t': `${dur + k * 2}s`, '--d': `${-delay - k * 5}s` })}
        />
      ))}
    </Layer>
  ));
}

/** Mây trôi và đàn chim bay ngang. */
function Sky({ clouds }: { clouds: number[][] }) {
  return (
    <>
      {clouds.map(([y, w, dur, done], i) => (
        <img
          key={i}
          className="sc-cloud"
          src={art('may.webp')}
          alt=""
          style={css({ '--y': y, '--w': w, '--t': `${dur}s`, '--d': `${-dur * done}s` })}
        />
      ))}
      <div className="sc-flock">
        {BIRDS.map(([x, y, w, delay], i) => (
          <svg
            key={i}
            viewBox="-16 -12 34 24"
            style={css({ left: `${x}%`, top: `${y}%`, width: `${w}%`, '--d': `${-delay}s` })}
          >
            <path d="M-16-5Q-6-7 0 0Q6-9 17-9Q7-3 2 4L5 10L0 6L-4 11L-2 3.5Q-8-3-16-5Z" fill="currentColor" />
          </svg>
        ))}
      </div>
    </>
  );
}

export function DayScene() {
  return (
    <>
      <Layer place="top">
        <Sky clouds={CLOUDS} />
        <Boughs src="ngay-troi-tan.webp" />
      </Layer>
      <Layer place="bottom">
        <Trees src="ngay-san-tan.webp" h={660} trees={GATE_TREES} />
      </Layer>
      <Petals />
    </>
  );
}

/** Quanh cuộn phim: cành phượng rủ ở góc đối diện bánh phim, mây, chim và hoa rơi sau dải phim. */
export function FilmScene() {
  return (
    <>
      <Layer place="film">
        <Sky clouds={FILM_CLOUDS} />
        <img className="sc-branch" src={art('canh-phuong-mo.webp')} alt="" loading="lazy" />
      </Layer>
      <Petals />
    </>
  );
}

/** Mây quanh trang văn: [cách mép trên % bề ngang khung, bề ngang %, giây đi hết, đã đi được bao nhiêu phần] */
const SPREAD_CLOUDS = [
  [1.5, 13, 120, 0.15],
  [22, 10, 100, 0.6],
];

/** Quanh trang văn "đồng hành": mây, chim bay ngang, hoa phượng rơi dưới cành (chỉ nửa phải, không đè chữ). */
export function SpreadScene() {
  return (
    <Layer place="spread">
      <Sky clouds={SPREAD_CLOUDS} />
      <div className="sc-spread-fall">
        {[0, 1].flatMap((k) =>
          PETALS.map(([x, dur, delay, size], i) => (
            <i
              key={`${k}-${i}`}
              className="sc-petal"
              style={css({ left: `${x + k * 40}%`, width: size, '--t': `${dur - 6 + k * 3}s`, '--d': `${-delay - k * 7}s` })}
            />
          )),
        )}
      </div>
    </Layer>
  );
}

export function NightScene() {
  return (
    <>
      <Layer place="top">
        {STARS.map(([x, y, size, delay], i) => (
          <i key={i} className="sc-star" style={css({ left: `${x}%`, '--y': y, width: size, '--d': `${-delay}s` })} />
        ))}
        <i className="sc-comet" />
        <Boughs src="dem-troi-tan.webp" />
      </Layer>
      <Petals />
      <Layer place="bottom">
        <Trees src="dem-san-tan.webp" h={520} trees={NIGHT_TREES} />
        <div className="sc-school">
          {WINDOWS.map(([x, y, w, h], i) => (
            <i
              key={i}
              className="sc-window"
              style={css({
                left: `${x / 20}%`,
                top: `${y / 5.2}%`,
                width: `${w / 20}%`,
                height: `${h / 5.2}%`,
                '--t': `${17 + i * 5}s`,
                '--d': `${-i * 7}s`,
              })}
            />
          ))}
        </div>
        {FIREFLIES.map(([x, y, delay, dur], i) => (
          <i key={i} className="sc-fly" style={css({ left: `${x}%`, '--y': y, '--t': `${dur}s`, '--d': `${-delay}s` })} />
        ))}
      </Layer>
    </>
  );
}

export function DawnScene() {
  return (
    <>
      <Layer place="bottom">
        {/* Ánh nắng nằm sau tranh: chỉ lộ ra ở khoảng trời trong suốt, đồi và mặt trời trong tranh che phần dưới */}
        <i className="sc-sun" />
        <img className="sc-dawn" src={art('binh-minh.webp')} alt="" loading="lazy" />
        {['left', 'right'].map((side) => (
          <div key={side} className={`sc-side sc-side--${side}`}>
            <div className="sc-tree">
              <img src={art('cay-than.webp')} alt="" loading="lazy" />
              <img className="sc-tree__top" src={art('cay-tan.webp')} alt="" loading="lazy" />
            </div>
            <img className="sc-grass sc-grass--back" src={art('co.webp')} alt="" loading="lazy" />
            <img className="sc-grass" src={art('co.webp')} alt="" loading="lazy" />
          </div>
        ))}
      </Layer>
      <Petals />
    </>
  );
}
