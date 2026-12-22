import rows from './after-phan.json';

/* ---------- Nội dung trang, lấy từ after-phan.json ----------
   Sửa chữ, ảnh, thêm truyện: sửa file đó, không cần sửa code. Ảnh nằm trong db/after-phan.db, ô img ghi đường dẫn của ảnh trong đó. Cách làm ghi trong README. */

export type Photo = (typeof rows.film)[number];
export type Gift = (typeof rows.gifts)[number];

export const { links, gifts } = rows;

export const sections = Object.fromEntries(rows.sections.map((s) => [s.id, s]));

/** Ảnh ba cảnh: họp khóa, muôn nẻo, ngày trở về. */
export const film = [1, 2, 3].map((n) => rows.film.filter((f) => f.roll === n));

/** Mọi trang của mọi truyện, xếp liền nhau. `head`: mở đầu truyện thì có tên người kể; `end`: hết truyện thì có chữ ký. */
export const pages = rows.pages.map((p, i, all) => ({
  ...p,
  head: all[i - 1]?.story !== p.story,
  end: all[i + 1]?.story !== p.story,
}));

export type Page = (typeof pages)[number];
