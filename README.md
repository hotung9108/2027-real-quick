# Bến Đêm Giao Thừa 2027 — Web 3D Chúc Mừng Năm Mới Người Yêu

Trải nghiệm không gian lễ hội 3D đêm giao thừa với Cổng Vòm Ánh Sáng, Cây Hoa Đào Phát Sáng, Thuyền Hoa Đăng trên mặt hồ phản chiếu, đường chân trời thành phố đêm, Mưa Sao Băng, Pháo Hoa 3D (Hoa cúc, Liễu rủ, Vòng xoáy, Trái tim), Đèn Trời lời chúc, Hộp Quà Bí Mật mở Phiếu Hẹn Hò, và form Gửi Điều Ước 2027.

## Chạy ở máy cá nhân

```bash
npm install
cp .env.example .env
npm run dev
```

## Bảo mật thông tin & Nhận thông báo qua `.env`

File `.gitignore` đã chặn `.env` để không bao giờ lộ tên người yêu, mật mã hay key lên GitHub.

1. Mở [.env.example](file:///D:/Codin/projects/ChucMungNamMoi/.env.example) và copy thành `.env`:
   - `VITE_RECEIVER_NAME`, `VITE_SENDER_NAME`: Tên 2 người.
   - `VITE_PASSCODE`, `VITE_PASSCODE_HINT`: Mật mã kỷ niệm để khóa màn hình chào mừng (để trống nếu muốn tắt khóa).
   - **Nhận thông báo khi người yêu chọn quà / gửi điều ước**:
     - **Cách 1 (Khuyên dùng - Formspree)**: Tạo form miễn phí tại `formspree.io`, dán URL vào `VITE_FORMSPREE_ENDPOINT`.
     - **Cách 2 (EmailJS)**: Điền `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, `VITE_EMAILJS_PUBLIC_KEY`.

## Deploy (Vercel / Netlify / Cloudflare Pages)

1. Push repo lên GitHub (file `.env` sẽ tự động được bỏ qua).
2. Import repo vào **Vercel** / **Netlify** / **Cloudflare Pages** (Build command: `npm run build`, Output directory: `dist`).
3. Vào mục **Environment Variables** trên Dashboard của nền tảng deploy và nhập các biến trong `.env` vào đó rồi Redeploy.
