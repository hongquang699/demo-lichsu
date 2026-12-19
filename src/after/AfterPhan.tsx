import { useRef, type CSSProperties } from 'react';
import { useInView, useVisible } from '../history/hooks';
import { FilmRoll } from './FilmRoll';
import { DawnScene, DayScene, NightScene } from './Scenes';
import { art, LITE } from './shared';
import { StoryBook } from './StoryBook';
import { useAutoScroll } from './useAutoScroll';
import { useFilmScroll } from './useFilmScroll';
import './after.css';

/* ---------- Trang "After Phan" ----------
   Cuộn phim (FRAMES trong FilmRoll.tsx) và cuốn sách (stories.ts) là chỗ của ảnh thật, hiện tạm dùng tranh khắc gỗ giữ chỗ. */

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

/** Một vế câu đối: mỗi chữ một dòng, buông từ trên xuống. Trình đọc màn hình đọc cả câu liền. */
function Panel({ line, side }: { line: string; side: 'left' | 'right' }) {
  return (
    <p className={`ap-panel ap-panel--${side}`}>
      <span className="ap-sr">{line}</span>
      <span className="ap-panel__board" aria-hidden="true">
        {line.split(' ').map((w, i) => (
          <span key={i}>{w}</span>
        ))}
      </span>
    </p>
  );
}

export function AfterPhan() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [heroRef, heroOn] = useVisible<HTMLElement>(0);
  const [gateRef, gateSeen] = useInView<HTMLElement>(0.2);
  const atEnd = useFilmScroll(rootRef); // cuộn tới cuối trang thì cất nút cuộn đi
  const [auto, setAuto] = useAutoScroll();

  return (
    <div ref={rootRef} className={`ap${LITE ? ' is-lite' : ''}`}>
      <header ref={heroRef} className={`ap-hero${heroOn ? ' is-on' : ''}`}>
        <picture>
          <source media="(max-aspect-ratio: 1/1)" srcSet={art('san-phuong-doc.webp')} />
          <img className="ap-hero__art" src={art('san-phuong.webp')} alt="" />
        </picture>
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
          <p>Viết tiếp những câu chuyện dang dở của tuổi học trò</p>
        </div>
      </header>

      {/* Nút cố định góc dưới bên phải: tạm dừng / xem tiếp */}
      <button
        type="button"
        className={`ap-scroll${atEnd ? ' is-hidden' : ''}`}
        onClick={() => setAuto(!auto)}
        tabIndex={atEnd ? -1 : undefined}
      >
        {/* Điện thoại chỉ hiện biểu tượng, chữ vẫn còn cho trình đọc màn hình */}
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d={auto ? 'M3 2h3.5v12H3zM9.5 2H13v12H9.5z' : 'M3 1.5 14 8 3 14.5z'} fill="currentColor" />
        </svg>
        <span className="ap-scroll__label">{auto ? 'Tạm dừng' : 'Xem tiếp'}</span>
      </button>

      <FilmRoll />

      {/* Cổng: hai vế câu đối treo hai bên lời mở */}
      <section ref={gateRef} className={`ap-gate${gateSeen ? ' is-in' : ''}`}>
        <DayScene />
        <Panel line={COUPLET[0]} side="left" />
        <Panel line={COUPLET[1]} side="right" />
        <div className="ap-gate__text">
          <h2>Rời mái trường, mỗi bước chân ngả về muôn nẻo.</h2>
          <p>
            Những con đường tưởng như song song, xa cách lại giao cắt, gặp gỡ trong ký ức, trong những giá trị chung và
            trong tình yêu dành cho mái trường Phan.
          </p>
          <p>
            Mỗi sự gặp gỡ là cơ hội để viết tiếp những câu chuyện còn dang dở của tuổi học trò, để những tình bạn năm
            nào tiếp tục lớn lên trong những chặng đường mới của cuộc sống.
          </p>
          <p>Và cũng có không ít những câu chuyện mới, những mối nhân duyên mới được chấp bút.</p>
        </div>
      </section>

      <FilmRoll from="right" offset={2} />

      <div className="ap-spread">
        <img className="ap-spread__branch" src={art('canh-phuong.webp')} alt="" width={1000} height={800} loading="lazy" />
        <section>
          <h2>
            Với nhiều cựu Phanner, trở về không chỉ để tìm lại ký ức tuổi học trò mà còn để cùng nhau viết tiếp câu
            chuyện mái trường.
          </h2>
          <p>
            Chính sự gắn bó bền bỉ của bao thế hệ học trò đã giúp những câu chuyện học trò không ngừng được tiếp nối, để
            mỗi thế hệ hôm nay lại có thêm ký ức đẹp và những ước mơ mới được chắp cánh.
          </p>
        </section>
      </div>

      <FilmRoll reel="hop" offset={4} />

      <section className="ap-night" aria-label="Những câu chuyện">
        <NightScene />
        <div className="ap-night__intro">
          <h2>
            Sau khi rời mái trường, dẫu tất bật và bộn bề với muôn vàn trải nghiệm sống, dường như mỗi Phanner vẫn luôn cất
            giấu <em>một khoảng trời dành riêng cho Phan</em>, cho ký ức về tuổi 17 đầy lưu luyến.
          </h2>
          <div>
            <p>
              Mỗi câu chuyện dưới đây là một lát cắt của hành trình trưởng thành, nơi những ký ức cũ được gọi tên bằng tất
              thảy lòng biết ơn và yêu thương.
            </p>
            <p>
              Chúng tớ sẽ luôn là người lắng nghe, nâng niu và kể lại, để những mảnh ký ức ấy tiếp tục lan toả, chạm đến
              những trái tim đã, đang và sẽ mang trong mình một phần thanh xuân mang tên Phan.
            </p>
          </div>
        </div>
        <StoryBook />
      </section>

      <footer className="ap-close">
        <DawnScene />
        <p className="ap-close__big">Thanh xuân có thể khép lại, nhưng hành trình thì vẫn tiếp tục.</p>
        <p>
          Dù bạn đi đâu, làm gì, Phan Bội Châu vẫn luôn là một phần thanh xuân không thể quên. Hãy cùng nhau viết tiếp
          những câu chuyện đẹp còn dang dở.
        </p>
        <p>Cảm ơn bạn, vì đã luôn là một phần của Phan Bội Châu.</p>
        <p className="ap-close__by">Nguyễn Yến Nhi – C1K49</p>
      </footer>
    </div>
  );
}
