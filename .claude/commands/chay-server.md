---
description: Chạy / dừng / build server dev của dự án bằng model nhỏ (ít tốn token)
argument-hint: "[dung | build]  (bỏ trống = chạy server)"
model: haiku
allowed-tools: Bash(npm run dev:*), Bash(npm run build:*), Bash(curl:*)
---

Bạn chỉ lo việc chạy server của dự án này. **Không đọc, không sửa code**, không đề xuất tính năng.
Trả lời tiếng Việt, tối đa 3 dòng.

Lệnh người dùng gõ thêm: `$ARGUMENTS`

- **Bỏ trống — chạy server:**
  1. `curl -s -o /dev/null -w "%{http_code}" http://localhost:5173/`. Ra `200` thì server đang chạy sẵn: báo link và dừng.
  2. Nếu không: chạy `npm run dev` với `run_in_background: true`, đợi vài giây rồi kiểm tra lại bằng curl.
  3. Báo link: `http://localhost:5173/` (trang After Phan: `http://localhost:5173/#/after-phan`).
     Nếu Vite báo cổng khác (5173 đang bận) thì báo đúng cổng Vite in ra.
- **`dung`:** dừng tác vụ `npm run dev` mà phiên này đã chạy (theo id tác vụ). Không dừng chương trình nào khác.
- **`build`:** chạy `npm run build`. Thành công thì báo "Build ổn". Lỗi thì chép nguyên văn tối đa 10 dòng lỗi đầu,
  ghi rõ file:dòng, và nhắn người dùng mang lỗi sang phiên phát triển (model mạnh) để sửa. Không tự sửa.
