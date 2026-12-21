import { Fleuron } from '../history/Ornament';
import { type Gift } from './content';
import { Paras } from './Paras';
import { art } from './shared';

interface GiftsProps {
  gifts: Gift[];
  fund: { heading: string; body: string; img: string | null };
}

/** Sổ vàng: những lần cựu học sinh góp sức cho trường, cuối sổ là câu chuyện một quỹ học bổng.
    Ảnh in trên giấy có số thứ tự đóng son, số tiền đóng như con dấu (gifts.css). */
export function Gifts({ gifts, fund }: GiftsProps) {
  return (
    <section className="ap-gifts" aria-label="Cựu học sinh đồng hành cùng nhà trường">
      <header className="ap-gifts__head" aria-hidden="true">
        <span>Sổ vàng</span>
        <Fleuron className="ap-gifts__orn" />
      </header>
      <ul>
        {gifts.map((g, i) => (
          <li key={i}>
            <figure className="ap-gifts__photo">
              <img src={g.img} alt={`${g.who} trao tặng nhà trường`} width={900} height={600} loading="lazy" decoding="async" />
              <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
            </figure>
            <div>
              <h3>{g.who}</h3>
              <p>{g.what}</p>
            </div>
            <strong>{g.worth}</strong>
          </li>
        ))}
      </ul>
      <article>
        <img className="ap-gifts__branch" src={art('canh-phuong.webp')} alt="" width={1000} height={800} loading="lazy" />
        <div>
          <h2>{fund.heading}</h2>
          {fund.img && (
            <figure className="ap-gifts__photo">
              <img src={fund.img} alt={fund.heading} width={900} height={600} loading="lazy" decoding="async" />
            </figure>
          )}
        </div>
        <div>
          <Paras text={fund.body} />
        </div>
      </article>
    </section>
  );
}
