import { useEffect, useRef, type CSSProperties, type MouseEvent, type PointerEvent } from 'react';
import { useVisible } from '../history/hooks';
import { sections as s } from './content';
import { burst, drift } from './Petals';
import { art } from './shared';
import { useScrollProgress } from './useScrollProgress';

/* ---------- Cảnh 1: sân phượng ----------
   Cảnh dính, cuộn trang là máy quay đi xuyên qua tán phượng vào sân trường, rồi hai câu thơ hiện từng chữ trên nền trời.
   Chạm vào tán cây thì cây rung, hoa rụng. */

const COUPLET = ['Khi ta ở chỉ là nơi đất ở', 'Khi ta đi đất bỗng hoá tâm hồn'];
/** Hai tán cây: [bên, tranh ngang, tranh dọc]. */
const TREES = [
  ['trai', 'san-phuong-tan-trai.webp', 'san-phuong-doc-tan-trai.webp'],
  ['phai', 'san-phuong-tan-phai.webp', 'san-phuong-doc-tan-phai.webp'],
];
const START = 0.46; // tiến độ cuộn lúc chữ đầu hiện ra
const GAP = 0.026; // mỗi chữ cách nhau bấy nhiêu

export function Hero() {
  const soulRef = useRef<HTMLSpanElement>(null);
  const bloomed = useRef(false);
  const ref = useScrollProgress<HTMLElement>('pin', (p) => {
    // Chữ "tâm hồn" vừa hiện thì nở ra một nắm hoa, cuộn ngược lên rồi xuống lại thì nở lại
    const done = p > START + GAP * 15;
    if (done && !bloomed.current && soulRef.current) {
      const r = soulRef.current.getBoundingClientRect();
      if (r.bottom > 0) burst(r.left + r.width / 2, r.top + r.height / 2, 34, 1.2);
    }
    bloomed.current = done;
  });
  const [stageRef, on] = useVisible<HTMLDivElement>(0);

  useEffect(() => {
    drift(on);
    return () => drift(false);
  }, [on]);

  const look = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    e.currentTarget.style.setProperty('--mx', (e.clientX / window.innerWidth - 0.5).toFixed(3));
    e.currentTarget.style.setProperty('--my', (e.clientY / window.innerHeight - 0.5).toFixed(3));
  };
  const shake = (e: MouseEvent<HTMLElement>) => {
    e.currentTarget.animate(
      [0, 1.6, -1.3, 0.8, -0.4, 0].map((d) => ({ transform: `rotate(${d}deg)` })),
      { duration: 900, easing: 'ease-out' },
    );
    burst(e.clientX, e.clientY, 30);
  };

  let k = 0;
  return (
    <header ref={ref} id="ap-san" className={`hero${on ? ' is-on' : ''}`}>
      <div ref={stageRef} className="hero__stage" onPointerMove={look}>
        <div className="hero__world">
          <picture>
            <source media="(max-aspect-ratio: 1/1)" srcSet={art('san-phuong-doc.webp')} />
            <img src={art('san-phuong-nen.webp')} alt="Dãy nhà học trường Phan giữa sân đầy hoa phượng" />
          </picture>
        </div>
        <div className="hero__head">
          <h1>After Phan</h1>
          <p className="hero__sub">{s.mo_dau.heading}</p>
          <p className="hero__note">{s.mo_dau.body}</p>
        </div>
        {TREES.map(([side, wide, tall]) => (
          <div key={side} className={`hero__tree hero__tree--${side}`} onClick={shake}>
            <picture>
              <source media="(max-aspect-ratio: 1/1)" srcSet={art(tall)} />
              <img src={art(wide)} alt="" draggable={false} />
            </picture>
          </div>
        ))}
        {/* Đi qua tán cây rồi thì hai cành phượng sà xuống, che ngọn cây trơ ở hai góc */}
        <img className="hero__bough" src={art('canh-phuong.webp')} alt="" />
        <img className="hero__bough hero__bough--trai" src={art('canh-phuong.webp')} alt="" />
        <p className="hero__verse">
          {COUPLET.map((line) => (
            <span key={line} className="hero__line">
              {line.split(' ').map((w, i, all) => {
                const soul = line === COUPLET[1] && i >= all.length - 2;
                return (
                  <span
                    key={i}
                    ref={soul && i === all.length - 1 ? soulRef : undefined}
                    className={soul ? 'is-soul' : undefined}
                    style={{ '--at': START + GAP * k++ } as CSSProperties}
                  >
                    {w}{' '}
                  </span>
                );
              })}
            </span>
          ))}
        </p>
      </div>
    </header>
  );
}
