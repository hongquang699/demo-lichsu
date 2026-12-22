import { useEffect, useState, type CSSProperties } from 'react';
import { prefersReducedMotion } from '../history/hooks';

/* ---------- Cành mục lục bên mép phải ----------
   Mỗi cảnh là một chiếc lá, cánh phượng trượt dọc cành theo chỗ đang xem. Dưới gốc là nút tự cuộn. */

/** `night`: cảnh nền tối, cành phải đổi sang màu giấy. Mã `id` trùng với id của từng cảnh. */
const CHAPTERS = [
  { id: 'ap-san', label: 'Hành trình trở về' },
  { id: 'ap-neo', label: 'Muôn nẻo' },
  { id: 'ap-vang', label: 'Sổ vàng' },
  { id: 'ap-nang', label: 'Quỹ “Em ước mong sao”', night: true },
  { id: 'ap-ve', label: 'Ngày trở về' },
  { id: 'ap-khoa', label: 'Họp khóa', night: true },
  { id: 'ap-troi', label: 'Khoảng trời của Phan', night: true },
  { id: 'ap-mai', label: 'Viết tiếp' },
];

export function Chapters({ auto, setAuto }: { auto: boolean; setAuto: (on: boolean) => void }) {
  const [now, setNow] = useState(0);

  // Cảnh nào đang nằm ngang giữa màn hình là cảnh đang xem
  useEffect(() => {
    const io = new IntersectionObserver(
      (list) => {
        for (const e of list) if (e.isIntersecting) setNow(CHAPTERS.findIndex((c) => c.id === e.target.id));
      },
      { rootMargin: '-50% 0px -50% 0px' },
    );
    for (const c of CHAPTERS) {
      const el = document.getElementById(c.id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, []);

  const go = (id: string) => {
    setAuto(false);
    document.getElementById(id)?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  };

  return (
    <nav className={`ap-stem${CHAPTERS[now]?.night ? ' is-night' : ''}`} aria-label="Các cảnh trong trang">
      <ol style={{ '--now': now, '--n': CHAPTERS.length - 1 } as CSSProperties}>
        {CHAPTERS.map((c, i) => (
          <li key={c.id}>
            <button type="button" onClick={() => go(c.id)} aria-current={i === now || undefined}>
              <span>{c.label}</span>
              <svg viewBox="0 0 24 14" aria-hidden="true">
                <path d="M24 7C18 0 8 0 1 7 8 14 18 14 24 7Z" />
              </svg>
            </button>
          </li>
        ))}
        <svg className="ap-stem__petal" viewBox="-26 -28 52 58" aria-hidden="true">
          <path d="M0 27C-3 17-7 12-15 5-24-4-20-21-8-24-4-25-2-22 0-19 3-23 7-26 12-23 22-17 22-3 14 5 7 12 3 17 0 27Z" />
        </svg>
      </ol>
      <button type="button" data-auto className="ap-stem__auto" onClick={() => setAuto(!auto)}>
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d={auto ? 'M3 2h3.5v12H3zM9.5 2H13v12H9.5z' : 'M3 1.5 14 8 3 14.5z'} />
        </svg>
        <span className="ap-sr">{auto ? 'Dừng tự cuộn' : 'Tự cuộn trang'}</span>
      </button>
    </nav>
  );
}
