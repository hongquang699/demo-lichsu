# Cách chạy

## Cần có

- [Node.js](https://nodejs.org/) 22.13 trở lên (kèm npm). Gõ `node -v` để xem máy đang có bản nào. Bản cũ hơn sẽ báo lỗi `node:sqlite`, vì trang đọc ảnh từ file `.db` bằng SQLite có sẵn trong Node.

Những lần sau chỉ cần `npm run dev`. Lấy bản mới nhất về thì `git pull` rồi `npm install`.

Mở trình duyệt:

- Trang chủ: http://localhost:5173/
- Trang After Phan: http://localhost:5173/#/after-phan

Cổng 5173 đang bận thì Vite tự đổi sang cổng khác, xem địa chỉ nó in ra. Bấm `Ctrl + C` để tắt.

## Build bản chính thức

```bash
npm run build
npm run preview
```

