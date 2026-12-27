import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const curriculumPath = path.join(rootDir, 'src', 'data', 'curriculum.json');

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function injectMeta(html, title, description) {
  const safeTitle = escapeHtml(title);
  const safeDesc = escapeHtml(description);
  return html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`)
    .replace(
      /<meta\s+name="description"[\s\S]*?\/>/,
      `<meta name="description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\s+property="og:title"[\s\S]*?\/>/,
      `<meta property="og:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta\s+property="og:description"[\s\S]*?\/>/,
      `<meta property="og:description" content="${safeDesc}" />`
    );
}

function main() {
  const indexHtmlPath = path.join(distDir, 'index.html');
  if (!fs.existsSync(indexHtmlPath)) {
    throw new Error('dist/index.html not found. Run vite build first.');
  }

  const baseHtml = fs.readFileSync(indexHtmlPath, 'utf8');
  const curriculum = JSON.parse(fs.readFileSync(curriculumPath, 'utf8'));

  const routes = [];

  for (const unit of curriculum.units) {
    routes.push({
      slug: unit.slug,
      title: `Unit ${unit.id}: ${unit.titleEn} (${unit.titleVi}) — Tiếng Anh 3`,
      description: `Ôn tập Unit ${unit.id}: ${unit.titleEn} (SGK Tập ${unit.book}, trang ${unit.pages}) với ${unit.vocabulary.length} thẻ từ vựng có phát âm, mẫu câu, trò chơi 5 sao và mẫu lệnh luyện nói AI.`,
    });
  }

  for (const review of curriculum.reviews) {
    routes.push({
      slug: review.slug,
      title: `Review ${review.id}: ${review.title} — Tiếng Anh 3`,
      description: `Tổng ôn ${review.title} (${review.textbookInfo}) cùng truyện ngắn ${review.story} và phiếu kiểm tra dành cho phụ huynh.`,
    });
  }

  routes.push({
    slug: 'qr-sheet',
    title: 'Phiếu 20 Mã QR Khổ A4 (In Dán Vở) — Tiếng Anh 3',
    description:
      'Trang in 20 mã QR chuẩn khổ A4 trỏ trực tiếp tới từng Unit Tiếng Anh lớp 3 để giáo viên cắt dán vào vở học sinh.',
  });

  for (const r of routes) {
    const dir = path.join(distDir, r.slug);
    fs.mkdirSync(dir, { recursive: true });
    const html = injectMeta(baseHtml, r.title, r.description);
    fs.writeFileSync(path.join(dir, 'index.html'), html, 'utf8');
  }

  // Also add .nojekyll so GitHub Pages serves everything cleanly
  fs.writeFileSync(path.join(distDir, '.nojekyll'), '', 'utf8');

  console.log(`Pre-rendered ${routes.length} static route entry points into dist/`);
}

main();
