import { type Photo } from './content';
import { FilmScene } from './Scenes';
import { art, COPIES } from './shared';

interface FilmRollProps {
  from?: 'left' | 'right';
  reel?: 'banh' | 'hop';
  frames: Photo[];
}

/** Cuộn phim 35mm kéo dần ra theo vị trí cuộn trang, kéo tay cũng được (xem useFilmScroll.ts). Bánh phim quay theo độ dài phim đã kéo;
    `from` là phía đặt cuộn, phim chạy về phía còn lại. */
export function FilmRoll({ from = 'left', reel = 'banh', frames }: FilmRollProps) {
  return (
    <div className={`ap-film ap-film--${from}`} role="group" aria-label="Cuộn phim những lần hội ngộ">
      <FilmScene />
      <div className={`ap-film__reel ap-film__reel--${reel}`}>
        <img src={art(reel === 'banh' ? 'banh-phim.webp' : 'hop-phim.webp')} alt="" draggable={false} />
      </div>
      <div className="ap-film__track">
        {Array.from({ length: COPIES }, () => frames)
          .flat()
          .map((f, i) => (
            <figure key={i} className="ap-frame" aria-hidden={i >= frames.length || undefined}>
              <span className="ap-frame__num" aria-hidden="true">
                {(i % frames.length) + 1}
              </span>
              <img src={f.img} alt="" width={900} height={600} loading="lazy" decoding="async" draggable={false} />
              <figcaption>{f.label}</figcaption>
            </figure>
          ))}
      </div>
    </div>
  );
}
