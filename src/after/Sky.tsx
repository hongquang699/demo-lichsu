import { useMemo, type CSSProperties, type PointerEvent } from 'react';
import { useVisible } from '../history/hooks';
import { sections as s } from './content';
import { Edge } from './Edge';
import { Paras } from './Paras';
import { art, LITE } from './shared';
import { SkyReader } from './SkyReader';
import { useScrollProgress } from './useScrollProgress';

/* ---------- Cảnh 7: khoảng trời dành riêng cho Phan ----------
   Nét khắc trời đêm xoay quanh vầng trăng theo tay cuộn và theo chuột. Phần đầu là câu mở truyện, dưới là khu đọc
   (SkyReader): mỗi trang truyện một ngôi sao. Đáy cảnh là ngôi trường đêm còn sáng đèn. */

/** Dãy số giả ngẫu nhiên cố định: lần mở trang nào sao cũng nằm đúng chỗ cũ. */
const spots = (n: number, seed: number) =>
  Array.from({ length: n }, (_, i) => {
    const at = (k: number) => Math.abs(Math.sin((i + 1) * k + seed) * 43758.5) % 1;
    return [at(12.99), at(78.23), at(39.35)];
  });
const DUST = spots(LITE ? 60 : 130, 3);
const TWINKLE = spots(LITE ? 7 : 16, 8); // chỉ ở phần đầu cảnh, xuống khu đọc thì lẫn với sao bấm được

/** Đặt cụm chữ giữa hai dấu * thành dòng lớn; dấu câu theo sau đi cùng cụm chữ, khỏi rơi xuống đầu dòng dưới. */
function Heading({ text }: { text: string }) {
  const ref = useScrollProgress<HTMLHeadingElement>('pass');
  const [, lead, big, tail] = text.match(/^([^*]*)\*([^*]+)\*(.*)$/s) ?? [null, text, '', ''];
  const [, mark, rest] = tail.match(/^([,.;:!?…]*)(.*)$/s)!;
  return (
    <h2 ref={ref} className="sk__title">
      <span className="sk__lead">{lead}</span>
      {big && (
        <strong>
          {(big + mark).split(' ').map((w, i) => (
            <span key={i} style={{ '--at': 0.16 + i * 0.022 } as CSSProperties}>
              {w}{' '}
            </span>
          ))}
        </strong>
      )}
      {rest && <span className="sk__tail">{rest.trim()}</span>}
    </h2>
  );
}

export function Sky() {
  const [ref, on] = useVisible<HTMLElement>(0);
  const skyRef = useScrollProgress<HTMLDivElement>('pass');
  const dust = useMemo(() => DUST.map(([x, y, z]) => `M${(x * 1600) | 0} ${(y * 2200) | 0}h${(1.5 + z * 3).toFixed(1)}`).join(''), []);

  const look = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || LITE) return;
    skyRef.current?.style.setProperty('--mx', (e.clientX / window.innerWidth - 0.5).toFixed(3));
    skyRef.current?.style.setProperty('--my', (e.clientY / window.innerHeight - 0.5).toFixed(3));
  };

  return (
    <section ref={ref} id="ap-troi" className={`sk${on ? ' is-on' : ''}${LITE ? ' is-lite' : ''}`} onPointerMove={look}>
      <div ref={skyRef} className="sk__sky" aria-hidden="true">
        <div className="sk__turn">
          <picture>
            <source media="(max-aspect-ratio: 1/1)" srcSet={art('dem-troi-nho.webp')} />
            <img src={art('dem-troi.webp')} alt="" width={2000} height={1900} loading="lazy" decoding="async" />
          </picture>
        </div>
        <div className="sk__stars">
          <svg viewBox="0 0 1600 2200" preserveAspectRatio="xMidYMid slice">
            <path d={dust} />
          </svg>
          {TWINKLE.map(([x, y, z], i) => (
            <i key={i} style={{ left: `${x * 100}%`, top: `${y * (LITE ? 12 : 36)}%`, '--s': 0.5 + z, '--d': `${-z * 9}s` } as CSSProperties} />
          ))}
        </div>
        <img className="sk__leaves" src={art('dem-troi-tan.webp')} alt="" width={2000} height={240} loading="lazy" decoding="async" />
        <i className="sk__meteor" />
      </div>
      <Edge color="var(--ap-ink)" />

      <div className="sk__intro">
        <Heading text={s.cau_chuyen.heading} />
        <div className="sk__body">
          <Paras text={s.cau_chuyen.body} />
        </div>
      </div>

      <SkyReader on={on} />

      <div className="sk__school">
        <picture>
          <source media="(max-aspect-ratio: 1/1)" srcSet={art('dem-san-nho.webp')} />
          <img src={art('dem-san.webp')} alt="Trường Phan ban đêm, các ô cửa sổ còn sáng đèn" width={2000} height={520} loading="lazy" decoding="async" />
        </picture>
        <img className="sk__crown" src={art('dem-san-tan.webp')} alt="" width={2000} height={520} loading="lazy" decoding="async" />
      </div>
      <Edge color="var(--ap-night)" at="bottom" />
    </section>
  );
}
