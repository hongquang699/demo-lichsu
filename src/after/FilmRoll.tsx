import { art, COPIES } from './shared';

/* Thay ảnh: chép ảnh vào public/after rồi đổi tên file ở `img`, ví dụ img: 'san-truong.jpg'.
   Ảnh ngang hay dọc đều được, khung tự cắt vừa. */
const FRAMES = [
  { label: 'Tượng cụ Phan', img: 'tuong.webp' },
  { label: 'Sân trường', img: 'ghe-da.webp' },
  { label: 'Nắng qua tán cây', img: 'tan-cay.webp' },
  { label: 'Hành lang', img: 'hanh-lang.webp' },
  { label: 'Lớp học', img: 'lop-hoc.webp' },
  { label: 'Ngày bế giảng', img: 'trong-truong.webp' },
];

interface FilmRollProps {
  from?: 'left' | 'right';
  reel?: 'banh' | 'hop';
  offset?: number;
}

/** Cuộn phim 35mm kéo dần ra theo vị trí cuộn trang, kéo tay cũng được (xem useFilmScroll.ts). Bánh phim quay theo độ dài phim đã kéo;
    `from` là phía đặt cuộn, phim chạy về phía còn lại; `offset` để mỗi dải mở đầu bằng ảnh khác nhau. */
export function FilmRoll({ from = 'left', reel = 'banh', offset = 0 }: FilmRollProps) {
  const frames = [...FRAMES.slice(offset), ...FRAMES.slice(0, offset)];
  return (
    <div className={`ap-film ap-film--${from}`} role="group" aria-label="Cuộn phim cảnh trường">
      <div className={`ap-film__reel ap-film__reel--${reel}`}>
        <img src={art(reel === 'banh' ? 'banh-phim.webp' : 'hop-phim.webp')} alt="" draggable={false} />
      </div>
      <div className="ap-film__track">
        {Array.from({ length: COPIES }, () => frames)
          .flat()
          .map((f, i) => (
            <figure key={i} className="ap-frame" aria-hidden={i >= FRAMES.length || undefined}>
              <span className="ap-frame__num" aria-hidden="true">
                {((i + offset) % FRAMES.length) + 1}
              </span>
              <img src={art(f.img)} alt="" width={1000} height={750} loading="lazy" draggable={false} />
              <figcaption>{f.label}</figcaption>
            </figure>
          ))}
      </div>
    </div>
  );
}
