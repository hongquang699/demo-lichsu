# Cách chạy

## Cần có

- [Node.js](https://nodejs.org/) 18 trở lên (kèm npm). Gõ `node -v` để xem máy đang có bản nào.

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

Chữ nằm trong file [src/after/after-phan.json](src/after/after-phan.json). Mọi ảnh của trang nằm trên Vercel Blob (team Codeprooj, kho `after-phan-db`): ảnh nội dung ở thư mục `anh`, ảnh trang trí (cây, mây, nền…) ở thư mục `after`. File JSON và CSS ghi thẳng link ảnh. Sửa file JSON xong thì `npm run dev` tự tải lại; bản chính thức thì chạy lại `npm run build`.

| Mục | Nội dung |
| --- | --- |
| `sections` | Tiêu đề và lời dẫn từng mục, `\n` là xuống đoạn. Không đổi `id` |
| `links` | Danh sách hội nhóm, `url` để `null` thì chỉ hiện chữ |
| `film` | Ảnh ba cuộn phim: `roll` 1 họp khóa, 2 kết nối, 3 ngày trở về. Mỗi cuộn nên có ít nhất 5 ảnh |
| `gifts` | Sổ vàng |
| `pages` | Từng trang sách. Các trang liền nhau cùng `story` là một truyện; `name`, `klass` là người kể. Mỗi trang nên dưới 70 chữ |

Thêm hoặc thay ảnh:

1. Vào kho `after-phan-db` trên Vercel, mở thư mục `anh`, bấm **Upload**, chọn ảnh (nên là `.webp`, rộng khoảng 900px).
2. Mở **Advanced Options**, tắt **Add random suffix**, đặt **Cache-Control Max-Age** là `3600`. Tải lên trùng tên là thay ảnh cũ, khoảng một giờ sau mọi người mới thấy ảnh mới.
3. Bấm **Copy URL** ở ảnh vừa tải, dán vào `img` trong file JSON.

Ảnh trang trí thay cách tương tự trong thư mục `after`, giữ đúng tên file cũ thì không phải sửa code.
