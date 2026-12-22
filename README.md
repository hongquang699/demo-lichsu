# Cách chạy

## Cần có

- [Node.js](https://nodejs.org/) 22.13 trở lên (kèm npm). Gõ `node -v` để xem máy đang có bản nào. Bản cũ hơn sẽ báo lỗi `node:sqlite`, vì trang đọc ảnh từ file `.db` bằng SQLite có sẵn trong Node.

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

Chữ nằm trong file [src/after/after-phan.json](src/after/after-phan.json). Mọi ảnh của trang nằm trong file `db/after-phan.db`, tải dự án về là có đủ. Sửa một trong hai file thì `npm run dev` tự tải lại trang; bản chính thức thì chạy lại `npm run build`.

| Mục | Nội dung |
| --- | --- |
| `sections` | Tiêu đề và lời dẫn từng mục, `\n` là xuống đoạn. Không đổi `id` |
| `links` | Danh sách hội nhóm, `url` để `null` thì chỉ hiện chữ |
| `film` | Ảnh ba cảnh: `roll` 1 là cảnh Họp khóa, 2 là Muôn nẻo, 3 là Ngày trở về |
| `gifts` | Sổ vàng, mỗi món quà là một chùm hoa trên cây phượng |
| `pages` | Từng trang truyện, mỗi trang là một ngôi sao. Các trang liền nhau cùng `story` là một truyện; `name`, `klass` là người kể. Mỗi trang nên dưới 70 chữ |

Thêm hoặc thay ảnh:

1. Mở `db/after-phan.db` bằng [DB Browser for SQLite](https://sqlitebrowser.org/), vào bảng `images`.
2. Mỗi dòng là một ảnh: `path` là đường dẫn (ảnh nội dung bắt đầu bằng `/anh/`, ảnh trang trí bằng `/after/`), `type` là `image/webp`, `data` là file ảnh. Ảnh nên là `.webp`, rộng khoảng 900px.
3. Bấm **Write Changes** để lưu. Ảnh mới thì ghi `path` của nó vào `img` trong file JSON; thay ảnh cũ thì giữ nguyên `path`, không phải sửa gì thêm.
