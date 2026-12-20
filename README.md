# Cách chạy

## Cần có

- [Node.js](https://nodejs.org/) 22.13 trở lên (kèm npm). Gõ `node -v` để xem máy đang có bản nào. Bản cũ hơn sẽ báo lỗi `node:sqlite`, vì trang đọc file `.db` bằng SQLite có sẵn trong Node.

## Chạy lần đầu trên một máy mới

```bash
git clone https://github.com/hongquang699/demo-lichsu.git
cd demo-lichsu
npm install
npm run dev
```

Không dùng git thì chép cả thư mục dự án (trừ `node_modules`), mở thư mục đó trong terminal rồi chạy hai lệnh cuối.

Những lần sau chỉ cần `npm run dev`. Lấy bản mới nhất về thì `git pull` rồi `npm install`.

Mở trình duyệt:

- Trang chủ: http://localhost:5173/
- Trang After Phan: http://localhost:5173/#/after-phan

Cổng 5173 đang bận thì Vite tự đổi sang cổng khác, xem địa chỉ nó in ra. Bấm `Ctrl + C` để tắt.

## Xem trên điện thoại

Cho điện thoại và máy tính dùng chung Wi-Fi, rồi chạy:

```bash
npm run dev -- --host
```

Mở dòng địa chỉ **Network** trên điện thoại, thêm `#/after-phan` vào cuối. Không mở được thì kiểm tra tường lửa Windows có đang chặn Node.js không. Lúc này ai dùng chung Wi-Fi cũng mở được trang, xem xong thì tắt đi.

## Build bản chính thức

```bash
npm run build
npm run preview
```

Kết quả nằm trong thư mục `dist/`, xem thử tại http://localhost:4173. Muốn biết trang có mượt không thì xem bản này, bản `dev` chạy nặng hơn.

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
