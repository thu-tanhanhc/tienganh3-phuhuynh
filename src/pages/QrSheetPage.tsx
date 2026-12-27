import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { ArrowLeft, Printer, Scissors, Check, Copy } from 'lucide-react';
import { curriculum } from '../data';
import { copyToClipboard } from '../lib/clipboard';

const DEFAULT_BASE_URL = 'https://thu-tanhanhc.github.io/tienganh3/phuhuynh';

export function QrSheetPage() {
  const [baseUrl, setBaseUrl] = useState(DEFAULT_BASE_URL);
  const [includeExtras, setIncludeExtras] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  useEffect(() => {
    document.title = 'Phiếu 20 Mã QR Khổ A4 (In Dán Vở) — Tiếng Anh 3';
  }, []);

  const cleanBase = baseUrl.replace(/\/+$/, '');

  const handleCopyBase = async () => {
    const ok = await copyToClipboard(`${cleanBase}/`);
    if (ok) {
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2500);
    }
  };

  return (
    <div className="min-h-dvh bg-slate-100 pb-12">
      {/* Control Toolbar (hidden when printing) */}
      <div className="no-print sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-slate-200 shadow-xs">
        <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold text-sm"
            >
              <ArrowLeft size={18} />
              <span>Trang chủ</span>
            </Link>
            <div>
              <h1 className="text-base sm:text-lg font-black text-slate-900">
                Phiếu 20 Mã QR Tiếng Anh 3 (Khổ A4)
              </h1>
              <p className="text-xs font-bold text-slate-500">
                Sẵn sàng in ra giấy A4 và cắt theo đường nét đứt để dán vào vở học sinh
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-100 text-sm font-bold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={includeExtras}
                onChange={(e) => setIncludeExtras(e.target.checked)}
                className="w-4 h-4 accent-sky-600 rounded"
              />
              <span>Thêm trang 2 (4 Review + Trang chủ)</span>
            </label>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-black text-sm sm:text-base shadow-sm cursor-pointer active:scale-95 transition-all"
            >
              <Printer size={18} />
              <span>In phiếu A4 / Lưu PDF</span>
            </button>
          </div>
        </div>

        {/* Base URL preview bar */}
        <div className="max-w-5xl mx-auto px-4 pb-3 flex flex-wrap items-center gap-2 text-xs sm:text-sm">
          <span className="font-extrabold text-slate-600">URL gốc mã QR:</span>
          <input
            type="url"
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value)}
            className="flex-1 min-w-[240px] px-3 py-1.5 rounded-lg border border-slate-300 bg-slate-50 font-mono text-xs sm:text-sm font-bold text-slate-800"
          />
          <button
            type="button"
            onClick={handleCopyBase}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs cursor-pointer"
          >
            {copiedUrl ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
            <span>{copiedUrl ? 'Đã chép' : 'Chép URL'}</span>
          </button>
        </div>
      </div>

      {/* Printable A4 Sheet: 20 Units in 4 columns x 5 rows */}
      <div className="max-w-[210mm] mx-auto my-6 px-2 sm:px-0">
        <div className="qr-print-sheet bg-white rounded-2xl shadow-lg border border-slate-200 p-4 sm:p-6">
          {/* Sheet Header */}
          <div className="flex items-center justify-between border-b-2 border-slate-800 pb-2 mb-3">
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-900 uppercase tracking-tight">
                PHIẾU MÃ QR ÔN TẬP TIẾNG ANH LỚP 3 (20 UNITS — TẬP 1 & TẬP 2)
              </h2>
              <p className="text-[11px] font-bold text-slate-600">
                Quét mã bằng Zalo hoặc Camera điện thoại để nghe từ vựng, mẫu câu, chơi trò chơi 5 sao & luyện nói AI cùng con mỗi tối.
              </p>
            </div>
            <div className="hidden sm:flex items-center gap-1 text-[11px] font-extrabold text-slate-500 shrink-0">
              <Scissors size={14} />
              <span>Cắt theo đường nét đứt</span>
            </div>
          </div>

          {/* 4 x 5 = 20 QR Grid optimized to fit cleanly on 1 A4 portrait page */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 print:grid-cols-4 print:gap-2">
            {curriculum.units.map((unit) => {
              const unitUrl = `${cleanBase}${unit.route}`;
              return (
                <div
                  key={unit.id}
                  className="qr-card border-[1.5px] border-dashed border-slate-400 rounded-xl p-2 flex flex-col items-center justify-between text-center bg-white"
                >
                  {/* Top badge */}
                  <div className="w-full flex items-center justify-between text-[10px] font-black mb-1">
                    <span
                      className={`px-1.5 py-0.5 rounded-md ${
                        unit.book === 1
                          ? 'bg-sky-100 text-sky-900'
                          : 'bg-emerald-100 text-emerald-900'
                      }`}
                    >
                      UNIT {unit.id}
                    </span>
                    <span className="text-slate-500">
                      T{unit.book} • Tr.{unit.pages}
                    </span>
                  </div>

                  {/* Crisp SVG QR Code */}
                  <div className="p-1 bg-white rounded-lg">
                    <QRCodeSVG
                      value={unitUrl}
                      size={104}
                      level="M"
                      includeMargin={false}
                      bgColor="#ffffff"
                      fgColor="#0f172a"
                    />
                  </div>

                  {/* Unit Title */}
                  <div className="mt-1 w-full space-y-0.5">
                    <div className="text-[11px] font-black text-slate-900 leading-tight line-clamp-1">
                      {unit.titleEn}
                    </div>
                    <div className="text-[10px] font-bold text-slate-600 leading-tight line-clamp-1">
                      {unit.titleVi}
                    </div>
                    <div className="text-[8.5px] font-mono text-slate-400 truncate">
                      {unit.route}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer line on A4 */}
          <div className="mt-2.5 pt-1.5 border-t border-slate-200 flex items-center justify-between text-[10px] font-bold text-slate-500">
            <span>Kho Học Liệu Số Tiếng Anh 3 — Đồng hành cùng phụ huynh</span>
            <span className="font-mono">{cleanBase}</span>
          </div>
        </div>

        {/* Optional Page 2: 4 Reviews + Home Page QR */}
        {includeExtras && (
          <div
            className="qr-print-sheet bg-white rounded-2xl shadow-lg border border-slate-200 p-4 sm:p-6 mt-6"
            style={{ pageBreakBefore: 'always' }}
          >
            <div className="border-b-2 border-slate-800 pb-2 mb-3">
              <h2 className="text-base sm:text-lg font-black text-slate-900 uppercase">
                MÃ QR TRANG CHỦ & 4 BÀI TỔNG ÔN (REVIEW 1 – 4)
              </h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 print:grid-cols-3">
              {/* Home QR */}
              <div className="qr-card border-[1.5px] border-dashed border-slate-400 rounded-xl p-3 flex flex-col items-center text-center">
                <span className="px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-900 text-xs font-black mb-2">
                  TRANG CHỦ (TẤT CẢ BÀI)
                </span>
                <QRCodeSVG value={`${cleanBase}/`} size={120} level="M" />
                <div className="mt-2 text-xs font-black text-slate-900">
                  Kho Học Liệu Tiếng Anh 3
                </div>
                <div className="text-[10px] font-bold text-slate-500">20 Units + 4 Reviews</div>
              </div>

              {curriculum.reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="qr-card border-[1.5px] border-dashed border-slate-400 rounded-xl p-3 flex flex-col items-center text-center"
                >
                  <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-950 text-xs font-black mb-2">
                    REVIEW {rev.id}
                  </span>
                  <QRCodeSVG value={`${cleanBase}${rev.route}`} size={120} level="M" />
                  <div className="mt-2 text-xs font-black text-slate-900">{rev.title}</div>
                  <div className="text-[10px] font-bold text-slate-500">{rev.textbookInfo}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
