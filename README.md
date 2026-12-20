## Yêu cầu

- Node.js 22.13 trở lên (kèm npm), vì trang đọc file `.db` bằng SQLite có sẵn trong Node

## Cài đặt

```bash
npm install
```

## Chạy khi phát triển

```bash
npm run dev
```

Mở trình duyệt tại http://localhost:5173

## Build bản chính thức

```bash
npm run build
```

Kết quả nằm trong thư mục `dist/`.

## Xem thử bản build

```bash
npm run preview
```

Mở trình duyệt tại http://localhost:4173

## Nội dung trang After Phan

Toàn bộ chữ và ảnh nằm trong một file: `db/after-phan.db`. Sửa bằng [DB Browser for SQLite](https://sqlitebrowser.org/), bấm **Write Changes** để lưu. Đang chạy `npm run dev` thì trang tự tải lại; bản chính thức thì chạy lại `npm run build`.

| Bảng | Nội dung |
| --- | --- |
| `sections` | Tiêu đề và lời dẫn từng mục, mỗi lần xuống dòng là một đoạn. Không đổi cột `id` |
| `links` | Danh sách hội nhóm, `url` để trống thì chỉ hiện chữ |
| `film_photos` | Ảnh ba cuộn phim: `roll` 1 họp khóa, 2 kết nối, 3 ngày trở về. Mỗi cuộn nên có ít nhất 5 ảnh |
| `gifts` | Sổ vàng |
| `stories`, `story_pages` | Người kể và từng trang sách, mỗi trang nên dưới 70 chữ |
| `images` | Ảnh. `path` phải bắt đầu bằng `/after/`, các bảng trên ghi đúng `path` này ở cột `img` |

Chuyển sang máy khác: chép cả thư mục dự án (trừ `node_modules`), rồi chạy `npm install` và `npm run dev`.
