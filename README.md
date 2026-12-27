# Kho Học Liệu Số Tiếng Anh Lớp 3 (Đồng Hành Cùng Phụ Huynh)

Ứng dụng web học liệu số **mobile-first** (React + Vite + Tailwind CSS) được xây dựng từ tài liệu `Tieng_Anh_3_Kho_Hoc_Lieu_20_Units.md` theo SGK **Tiếng Anh 3 – Tập 1 & Tập 2** (NXB Giáo dục Việt Nam & Macmillan).

## Tính năng chính

- **Trang chủ (`/`)**: Liệt kê đầy đủ **20 Unit** (Tập 1 & Tập 2) + **4 bài Review**, tìm kiếm nhanh, lọc theo Tập 1 / Tập 2 và lưu số sao bé đạt được.
- **20 trang bài học (`/unit-1` ... `/unit-20`)** với **4 tab lớn**, chữ to, thân thiện với trẻ 8 tuổi và phụ huynh:
  1. **Thẻ từ vựng (Flashcards)**: Thẻ lật 3D (xem từng thẻ lớn hoặc xem tất cả), phát âm **1.0x (chuẩn)** và **0.7x (chậm)** cho cả từ vựng lẫn câu ví dụ.
  2. **Mẫu câu & Phát âm**: Hội thoại dạng bong bóng chat A/B có nút nghe từng câu & nghe cả hội thoại, mục luyện phát âm Phonics kèm mẹo cho phụ huynh, và bài Chant/Song khởi động vui.
  3. **Trò chơi 5 câu hỏi**: Tính sao khen thưởng khích lệ (không chấm điểm rớt theo Thông tư 27/2020/TT-BGDĐT), kèm giải thích dễ hiểu.
  4. **Góc phụ huynh**: Lộ trình đồng hành 10 phút mỗi tối + nút **1 chạm sao chép Prompt Voice AI** để dán vào ChatGPT/Gemini Voice Mode.
- **4 trang tổng ôn (`/review-1` ... `/review-4`)**: Tóm tắt truyện ngắn *Cat and Mouse*, phiếu kiểm tra tương tác (checklist) phụ huynh tick cùng con, và trò chơi 5 câu tổng ôn.
- **Trang in 20 mã QR khổ A4 (`/qr-sheet`)**: Tự động tạo 20 mã QR trỏ trực tiếp tới URL production từng Unit theo lưới 4×5 trên 1 trang A4 có đường nét đứt để giáo viên in, cắt dán vào vở học sinh.
- **Âm thanh MP3 tĩnh từ Edge TTS (`en-GB-MaisieNeural`)**: Phát mượt cả trong trình duyệt Zalo trên điện thoại, tự động fallback sang Web Speech API nếu cần.

## Phát triển cục bộ

```bash
npm install
npm run dev
```

### Cập nhật dữ liệu hoặc sinh lại file âm thanh MP3

```bash
# Đọc lại Tieng_Anh_3_Kho_Hoc_Lieu_20_Units.md -> src/data/curriculum.json
npm run parse-data

# Sinh file MP3 tĩnh bằng Edge TTS (en-GB-MaisieNeural) -> public/audio/
npm run generate-audio

# Build production & pre-render tĩnh tất cả route (/unit-1..20, /review-1..4, /qr-sheet)
npm run build
```

## Triển khai tự động lên `https://thu-tanhanhc.github.io/tienganh3/phuhuynh/`

Workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) tự động build và đẩy thư mục `dist/` vào đường dẫn `tienganh3/phuhuynh` trong repo `thu-tanhanhc/thu-tanhanhc.github.io`.

**Thiết lập 1 lần duy nhất trên GitHub:**
1. Tạo **Fine-grained Personal Access Token (PAT)** có quyền **Contents: Read and write** trên repo `thu-tanhanhc/thu-tanhanhc.github.io`.
2. Vào repo `thu-tanhanhc/tienganh3-phuhuynh` → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**.
3. Tạo secret tên **`PAGES_DEPLOY_TOKEN`** và dán giá trị PAT vào.
4. Chạy lại workflow trong tab **Actions** (hoặc push commit mới) — trang web sẽ hoạt động tại `https://thu-tanhanhc.github.io/tienganh3/phuhuynh/`.
