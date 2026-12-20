import rows from '../../db/after-phan.db';

/* ---------- Nội dung trang, lấy từ db/after-phan.db ----------
   Sửa chữ, ảnh, thêm truyện: mở file đó bằng DB Browser for SQLite, không cần sửa code. Cách làm ghi trong README. */

export type Photo = (typeof rows.film)[number];
export type Gift = (typeof rows.gifts)[number];

export const { links, gifts } = rows;

export const sections = Object.fromEntries(rows.sections.map((s) => [s.id, s]));

/** Ảnh ba cuộn phim. */
export const film = [1, 2, 3].map((n) => rows.film.filter((f) => f.roll === n));

/** Mọi trang của mọi truyện, xếp liền nhau. `head`: mở đầu truyện thì có tên người kể; `end`: hết truyện thì có chữ ký. */
export const pages = rows.pages.map((p, i, all) => ({
  ...p,
  head: all[i - 1]?.story !== p.story,
  end: all[i + 1]?.story !== p.story,
}));

export type Page = (typeof pages)[number];
