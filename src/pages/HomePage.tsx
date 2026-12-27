import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { QrCode, Search, Star, BookOpen, Sparkles, ChevronRight } from 'lucide-react';
import { curriculum, getUnitPalette } from '../data';
import { getUnitStars } from '../lib/storage';

type FilterBook = 'all' | 1 | 2;

export function HomePage() {
  const [filterBook, setFilterBook] = useState<FilterBook>('all');
  const [search, setSearch] = useState('');
  const unitStars = useMemo(() => getUnitStars(), []);

  const totalEarnedStars = useMemo(
    () => Object.values(unitStars).reduce((sum, n) => sum + n, 0),
    [unitStars]
  );

  const normalizedQuery = search.trim().toLowerCase();

  const matchesSearch = (text: string) =>
    !normalizedQuery || text.toLowerCase().includes(normalizedQuery);

  const bookGroups = [
    {
      book: 1,
      title: 'Tập 1 — Học kỳ I',
      subtitle: 'Units 1 – 10 & Review 1, 2 (Me and My Friends • Me and My School)',
      accent: 'from-sky-500 to-blue-600',
      badge: 'bg-sky-100 text-sky-800',
      sections: [
        { units: curriculum.units.filter((u) => u.id >= 1 && u.id <= 5), review: curriculum.reviews[0] },
        { units: curriculum.units.filter((u) => u.id >= 6 && u.id <= 10), review: curriculum.reviews[1] },
      ],
    },
    {
      book: 2,
      title: 'Tập 2 — Học kỳ II',
      subtitle: 'Units 11 – 20 & Review 3, 4 (Me and My Family • Me and the World Around)',
      accent: 'from-emerald-500 to-teal-600',
      badge: 'bg-emerald-100 text-emerald-800',
      sections: [
        { units: curriculum.units.filter((u) => u.id >= 11 && u.id <= 15), review: curriculum.reviews[2] },
        { units: curriculum.units.filter((u) => u.id >= 16 && u.id <= 20), review: curriculum.reviews[3] },
      ],
    },
  ].filter((g) => filterBook === 'all' || g.book === filterBook);

  return (
    <div className="min-h-dvh pb-12">
      {/* Friendly Hero Header */}
      <header className="bg-gradient-to-br from-sky-500 via-blue-600 to-indigo-600 text-white rounded-b-[2rem] shadow-lg">
        <div className="max-w-4xl mx-auto px-4 pt-6 pb-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/20 backdrop-blur-xs text-sm font-extrabold">
              <BookOpen size={16} />
              <span>Tiếng Anh 3 • Sách Học Sinh (Tập 1 & 2)</span>
            </div>

            <Link
              to="/qr-sheet"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-900 font-black text-sm shadow-sm active:scale-95 transition-all"
            >
              <QrCode size={18} />
              <span>Phiếu 20 mã QR (In A4)</span>
            </Link>
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
              🌟 Kho Học Liệu Số Tiếng Anh 3
            </h1>
            <p className="text-base sm:text-lg font-semibold text-sky-100 max-w-2xl leading-relaxed">
              Ôn tập 10 phút mỗi tối cùng con: Thẻ từ vựng lật được có giọng đọc chuẩn/chậm,
              Mẫu câu, Trò chơi 5 sao và Mẫu lệnh luyện nói AI.
            </p>
          </div>

          {/* Stats strip */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-4 pt-1">
            <div className="bg-white/15 backdrop-blur-xs rounded-2xl p-3 text-center">
              <div className="text-2xl sm:text-3xl font-black">20</div>
              <div className="text-xs sm:text-sm font-bold text-sky-100">Bài học Unit</div>
            </div>
            <div className="bg-white/15 backdrop-blur-xs rounded-2xl p-3 text-center">
              <div className="text-2xl sm:text-3xl font-black">4</div>
              <div className="text-xs sm:text-sm font-bold text-sky-100">Bài Review</div>
            </div>
            <div className="bg-white/15 backdrop-blur-xs rounded-2xl p-3 text-center">
              <div className="text-2xl sm:text-3xl font-black flex items-center justify-center gap-1">
                <span>{totalEarnedStars}</span>
                <Star size={20} className="fill-amber-300 text-amber-300" />
              </div>
              <div className="text-xs sm:text-sm font-bold text-sky-100">Sao con đạt</div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 mt-6 space-y-8">
        {/* Search & Book Filter */}
        <section className="bg-white rounded-3xl border border-sky-100 shadow-xs p-4 space-y-3">
          <div className="relative">
            <Search
              size={20}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm bài học theo số Unit, tên tiếng Anh hoặc tiếng Việt..."
              className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-50 border-2 border-slate-200 focus:border-sky-400 focus:bg-white focus:outline-none text-base font-bold text-slate-800 placeholder:text-slate-400"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                { value: 'all', label: 'Tất cả (20 Units + 4 Reviews)' },
                { value: 1, label: 'Tập 1 (Units 1–10)' },
                { value: 2, label: 'Tập 2 (Units 11–20)' },
              ] as const
            ).map((tab) => (
              <button
                key={String(tab.value)}
                type="button"
                onClick={() => setFilterBook(tab.value)}
                className={`px-4 py-2 rounded-xl text-sm sm:text-base font-extrabold cursor-pointer transition-all ${
                  filterBook === tab.value
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </section>

        {/* Units & Reviews grouped by Book */}
        {bookGroups.map((group) => {
          const visibleSections = group.sections
            .map((sec) => ({
              units: sec.units.filter((u) =>
                matchesSearch(
                  `unit ${u.id} ${u.titleEn} ${u.titleVi} ${u.theme} ${u.vocabulary
                    .map((v) => `${v.word} ${v.meaning}`)
                    .join(' ')}`
                )
              ),
              review:
                sec.review &&
                matchesSearch(
                  `review ${sec.review.id} ${sec.review.title} ${sec.review.focus} ${sec.review.story}`
                )
                  ? sec.review
                  : null,
            }))
            .filter((sec) => sec.units.length > 0 || sec.review);

          if (visibleSections.length === 0) return null;

          return (
            <section key={group.book} className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-1 px-1">
                <div>
                  <span
                    className={`inline-block px-3 py-0.5 rounded-full text-xs font-black uppercase tracking-wide mb-1 ${group.badge}`}
                  >
                    Sách Tiếng Anh 3
                  </span>
                  <h2 className="text-2xl font-black text-slate-900">{group.title}</h2>
                </div>
                <p className="text-sm font-bold text-slate-500">{group.subtitle}</p>
              </div>

              <div className="space-y-4">
                {visibleSections.map((sec, sIdx) => (
                  <div key={sIdx} className="space-y-3">
                    {/* Unit cards grid */}
                    {sec.units.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        {sec.units.map((unit) => {
                          const palette = getUnitPalette(unit.color);
                          const stars = unitStars[unit.id] ?? 0;

                          return (
                            <Link
                              key={unit.id}
                              to={unit.route}
                              className="group bg-white rounded-3xl border-2 border-slate-100 hover:border-sky-300 shadow-xs hover:shadow-md p-4 sm:p-5 flex items-center gap-4 transition-all active:scale-[0.99]"
                            >
                              <div
                                className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br ${palette.gradient} text-white flex flex-col items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform`}
                              >
                                <span className="text-2xl sm:text-3xl leading-none">
                                  {unit.emoji}
                                </span>
                              </div>

                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span
                                    className={`px-2.5 py-0.5 rounded-full text-xs font-black border ${palette.badge}`}
                                  >
                                    Unit {unit.id}
                                  </span>
                                  <span className="text-xs font-bold text-slate-400">
                                    Trang {unit.pages}
                                  </span>
                                  {stars > 0 && (
                                    <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-black">
                                      <Star size={12} className="fill-amber-400 text-amber-500" />
                                      {stars}/5
                                    </span>
                                  )}
                                </div>

                                <div className="text-lg sm:text-xl font-black text-slate-900 group-hover:text-sky-700 leading-snug truncate">
                                  {unit.titleEn}
                                </div>
                                <div className="text-sm sm:text-base font-bold text-slate-500 truncate">
                                  {unit.titleVi}
                                </div>
                              </div>

                              <ChevronRight
                                size={22}
                                className="text-slate-300 group-hover:text-sky-500 group-hover:translate-x-0.5 transition-all shrink-0"
                              />
                            </Link>
                          );
                        })}
                      </div>
                    )}

                    {/* Review banner card */}
                    {sec.review && (
                      <Link
                        to={sec.review.route}
                        className="group block bg-gradient-to-r from-amber-50 via-yellow-50 to-orange-50 hover:from-amber-100/80 hover:to-orange-100/80 rounded-3xl border-2 border-amber-200 hover:border-amber-400 p-4 sm:p-5 shadow-xs transition-all active:scale-[0.99]"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-14 h-14 rounded-2xl bg-amber-400 text-white text-2xl sm:text-3xl flex items-center justify-center shrink-0 shadow-xs">
                            {sec.review.emoji}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 mb-0.5">
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-200 text-amber-950 text-xs font-black">
                                <Sparkles size={12} /> Review {sec.review.id}
                              </span>
                              <span className="text-xs font-bold text-amber-800">
                                {sec.review.textbookInfo}
                              </span>
                            </div>
                            <div className="text-lg sm:text-xl font-black text-slate-900">
                              {sec.review.title}
                            </div>
                            <div className="text-sm font-bold text-amber-900/80 line-clamp-1">
                              📖 {sec.review.story}
                            </div>
                          </div>
                          <ChevronRight
                            size={24}
                            className="text-amber-500 group-hover:translate-x-1 transition-transform shrink-0"
                          />
                        </div>
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            </section>
          );
        })}

        {/* Footer note */}
        <footer className="text-center pt-6 pb-4 space-y-2 text-sm font-bold text-slate-500">
          <p>
            📚 Dữ liệu chuẩn theo SGK Tiếng Anh 3 – Tập 1 & Tập 2 (NXB Giáo dục Việt Nam & Macmillan)
          </p>
          <p>
            <Link
              to="/qr-sheet"
              className="text-sky-600 hover:text-sky-800 underline underline-offset-4"
            >
              Mở trang in 20 mã QR khổ A4 dành cho giáo viên →
            </Link>
          </p>
        </footer>
      </main>
    </div>
  );
}
