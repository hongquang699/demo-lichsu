import { type Gift } from './content';
import { Paras } from './Paras';

interface GiftsProps {
  gifts: Gift[];
  fund: { heading: string; body: string; img: string | null };
}

/** Sổ vàng: những lần cựu học sinh góp sức cho trường, cuối sổ là câu chuyện một quỹ học bổng. */
export function Gifts({ gifts, fund }: GiftsProps) {
  return (
    <section className="ap-gifts" aria-label="Cựu học sinh đồng hành cùng nhà trường">
      <ul>
        {gifts.map((g, i) => (
          <li key={i}>
            <img src={g.img} alt={`${g.who} trao tặng nhà trường`} width={900} height={600} loading="lazy" decoding="async" />
            <div>
              <h3>{g.who}</h3>
              <p>{g.what}</p>
            </div>
            <strong>{g.worth}</strong>
          </li>
        ))}
      </ul>
      <article>
        <div>
          <h2>{fund.heading}</h2>
          {fund.img && <img src={fund.img} alt={fund.heading} width={900} height={600} loading="lazy" decoding="async" />}
        </div>
        <div>
          <Paras text={fund.body} />
        </div>
      </article>
    </section>
  );
}
