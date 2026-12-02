import { ArrowUpRight, Check, Copy, Mail } from 'lucide-react';
import { useMemo, useState } from 'react';
import { WORK_CATEGORIES, type PortfolioProfile, type PortfolioWork } from '../types';
import { ResilientImage } from './ResilientImage';

interface PublicPortfolioProps {
  profile: PortfolioProfile;
  works: PortfolioWork[];
  loadingWorks: boolean;
  onOpenWork: (workId: string) => void;
}

type CategoryFilter = 'Semua' | (typeof WORK_CATEGORIES)[number];

export function PublicPortfolio({
  profile,
  works,
  loadingWorks,
  onOpenWork,
}: PublicPortfolioProps) {
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('Semua');
  const [copiedEmail, setCopiedEmail] = useState(false);

  const heroWork = useMemo(() => {
    return works.find((w) => w.featured) || works[0] || null;
  }, [works]);

  const filteredWorks = useMemo(() => {
    if (selectedCategory === 'Semua') return works;
    return works.filter((w) => w.category === selectedCategory);
  }, [works, selectedCategory]);

  const handleCopyEmail = async () => {
    if (!profile.email) return;
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      // Fallback ignored safely
    }
  };

  return (
    <main className="bg-[#F7F6F2] text-[#181715]">
      {/* Section 1: Split-Screen Editorial Hero */}
      <section className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-10 pt-8 pb-12 sm:pt-12 sm:pb-16 lg:pt-16 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 items-stretch">
          {/* Left Column: Typographic Anchor */}
          <div className="lg:col-span-6 flex flex-col justify-between py-1 sm:py-2">
            <div>
              <p className="text-xs sm:text-sm text-[#78746C] mb-4 sm:mb-5 flex flex-wrap items-center gap-2">
                <span>{profile.location}</span>
                <span aria-hidden="true">·</span>
                <span>{profile.skills.join(' & ')}</span>
              </p>

              <h1
                className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-semibold leading-[1.08] tracking-tight text-[#181715] mb-5 sm:mb-6"
                style={{ textWrap: 'balance' }}
              >
                {profile.tagline}
              </h1>

              <p className="text-[15px] sm:text-[17px] text-[#54514B] leading-[1.7] max-w-xl mb-8 sm:mb-9">
                {profile.bio}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 sm:gap-6 pt-1">
              <a
                href="#karya"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] text-sm font-medium text-white bg-[#1E3A5F] rounded-lg hover:bg-[#162C49] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F]"
              >
                <span>Jelajahi Galeri Karya</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>

              <a
                href="#profil"
                className="inline-flex items-center min-h-[44px] px-2 text-sm font-medium text-[#181715] hover:text-[#1E3A5F] transition-colors duration-150 underline underline-offset-4 decoration-[#C9C4B9] hover:decoration-[#1E3A5F] whitespace-nowrap shrink-0"
              >
                Profil &amp; Rekam Jejak
              </a>
            </div>
          </div>

          {/* Right Column: Museum-Mat Featured Photograph */}
          <div className="lg:col-span-6 flex">
            {heroWork ? (
              <button
                type="button"
                onClick={() => onOpenWork(heroWork.id)}
                className="group w-full flex flex-col text-left bg-white p-3 sm:p-4 border border-[#E6E3DC] rounded-2xl shadow-[0_8px_30px_rgb(24,23,21,0.04)] hover:shadow-[0_14px_36px_rgb(24,23,21,0.07)] transition-shadow duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F]"
              >
                <div className="relative flex-1 min-h-[260px] sm:min-h-[360px] lg:min-h-[400px] w-full overflow-hidden rounded-xl bg-[#EFECE6]">
                  <ResilientImage
                    src={heroWork.imageUrl}
                    alt={heroWork.title}
                    className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                    fallbackTitle={heroWork.title}
                  />
                </div>
                <div className="pt-4 px-1 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs text-[#78746C] flex items-center gap-2">
                      <span>Karya Pilihan</span>
                      <span aria-hidden="true">·</span>
                      <span>{heroWork.category}</span>
                      {heroWork.location && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{heroWork.location}</span>
                        </>
                      )}
                    </p>
                    <p className="font-display text-xl sm:text-2xl font-semibold text-[#181715] truncate mt-0.5">
                      {heroWork.title}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-[#1E3A5F] whitespace-nowrap shrink-0">
                    Buka Detail →
                  </span>
                </div>
              </button>
            ) : (
              <div className="w-full min-h-[320px] bg-white border border-[#E6E3DC] rounded-2xl flex items-center justify-center p-8 text-center">
                <p className="text-sm text-[#78746C]">
                  Belum ada karya yang dipublikasikan.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* 4-Column Editorial Strip Below Hero Split */}
        <div className="mt-10 sm:mt-14 lg:mt-16 pt-7 border-t border-[#E6E3DC] grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          <div>
            <p className="text-xs text-[#78746C] font-mono-tabular mb-1">01 · Kreator</p>
            <p className="text-sm font-semibold text-[#181715]">{profile.displayName}</p>
          </div>
          <div>
            <p className="text-xs text-[#78746C] font-mono-tabular mb-1">02 · Disiplin</p>
            <p className="text-sm font-semibold text-[#181715]">
              {profile.skills.join(' · ') || 'Fotografi · Desain Grafis'}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#78746C] font-mono-tabular mb-1">03 · Koleksi</p>
            <p className="text-sm font-semibold text-[#181715] font-mono-tabular">
              {works.length} Karya Terpublikasi
            </p>
          </div>
          <div>
            <p className="text-xs text-[#78746C] font-mono-tabular mb-1">04 · Basis</p>
            <p className="text-sm font-semibold text-[#181715]">Pagatan, Tanah Bumbu</p>
          </div>
        </div>
      </section>

      {/* Section 2: Curated Portfolio Gallery */}
      <section
        id="karya"
        className="scroll-mt-20 border-t border-[#E6E3DC] bg-white py-14 sm:py-20 lg:py-24"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-12">
            <div>
              <p className="text-xs text-[#78746C] font-mono-tabular mb-2">
                01. Galeri Terkurasi
              </p>
              <h2
                className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold tracking-tight text-[#181715]"
                style={{ textWrap: 'balance' }}
              >
                Kumpulan Foto &amp; Karya Visual
              </h2>
            </div>

            {/* Interactive Category Filter Segmented Control (scrollable on narrow mobile) */}
            <div className="max-w-full overflow-x-auto no-scrollbar self-start md:self-auto">
              <div
                role="tablist"
                aria-label="Filter kategori karya"
                className="inline-flex items-center gap-1 p-1 bg-[#F2F0EA] rounded-lg"
              >
                {(['Semua', ...WORK_CATEGORIES] as const).map((cat) => {
                  const isActive = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-white text-[#181715] shadow-xs'
                          : 'text-[#54514B] hover:text-[#181715]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {loadingWorks && works.length === 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {[0, 1].map((idx) => (
                <div
                  key={idx}
                  className="bg-[#EFECE6] rounded-2xl aspect-[4/3] animate-pulse"
                />
              ))}
            </div>
          ) : filteredWorks.length === 0 ? (
            <div className="border border-[#E6E3DC] rounded-2xl p-10 sm:p-12 text-center bg-[#F7F6F2]">
              <p className="font-display text-2xl text-[#181715] mb-2">
                Belum ada karya pada kategori {selectedCategory}
              </p>
              <p className="text-sm text-[#54514B] mb-6">
                Pilih kategori lain untuk melihat koleksi karya yang tersedia.
              </p>
              <button
                type="button"
                onClick={() => setSelectedCategory('Semua')}
                className="px-5 py-2.5 text-xs font-medium text-[#181715] bg-white border border-[#DCD8CE] rounded-lg hover:bg-[#F7F6F2] transition-colors cursor-pointer"
              >
                Tampilkan Semua Karya
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
              {filteredWorks.map((work, index) => {
                const isLeadFeature = filteredWorks.length >= 3 && index === 0;

                if (isLeadFeature) {
                  return (
                    <article key={work.id} className="md:col-span-2">
                      <button
                        type="button"
                        onClick={() => onOpenWork(work.id)}
                        className="group w-full text-left bg-[#F7F6F2] border border-[#E6E3DC] rounded-2xl p-3 sm:p-4 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center hover:shadow-[0_12px_32px_rgb(24,23,21,0.06)] transition-shadow duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A5F]"
                      >
                        <div className="lg:col-span-7 aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#EFECE6]">
                          <ResilientImage
                            src={work.imageUrl}
                            alt={work.title}
                            className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                            fallbackTitle={work.title}
                          />
                        </div>
                        <div className="lg:col-span-5 px-2 sm:px-3 py-2">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#78746C] mb-3">
                            <span className="font-mono-tabular">
                              {String(index + 1).padStart(2, '0')}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{work.category}</span>
                            {work.location && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>{work.location}</span>
                              </>
                            )}
                            {work.year && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono-tabular">{work.year}</span>
                              </>
                            )}
                          </div>
                          <h3 className="font-display text-3xl lg:text-4xl font-semibold text-[#181715] group-hover:text-[#1E3A5F] transition-colors duration-150 mb-3">
                            {work.title}
                          </h3>
                          <p className="text-[15px] text-[#54514B] leading-[1.7] line-clamp-4 mb-5">
                            {work.description}
                          </p>
                          <span className="text-xs font-medium text-[#1E3A5F]">
                            Baca Cerita Karya →
                          </span>
                        </div>
                      </button>
                    </article>
                  );
                }

                return (
                  <article key={work.id}>
                    <button
                      type="button"
                      onClick={() => onOpenWork(work.id)}
                      className="group w-full text-left block bg-[#F7F6F2] border border-[#E6E3DC] rounded-2xl p-3 sm:p-4 hover:shadow-[0_12px_32px_rgb(24,23,21,0.06)] transition-shadow duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A5F]"
                    >
                      <div className="w-full overflow-hidden rounded-xl bg-[#EFECE6] aspect-[4/3]">
                        <ResilientImage
                          src={work.imageUrl}
                          alt={work.title}
                          className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                          fallbackTitle={work.title}
                        />
                      </div>

                      <div className="pt-4 px-1.5 pb-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#78746C] mb-2">
                          <span className="font-mono-tabular">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{work.category}</span>
                          {work.location && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{work.location}</span>
                            </>
                          )}
                          {work.year && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono-tabular">{work.year}</span>
                            </>
                          )}
                        </div>

                        <div className="flex items-baseline justify-between gap-4 mb-2">
                          <h3 className="font-display text-2xl lg:text-[1.75rem] font-semibold text-[#181715] group-hover:text-[#1E3A5F] transition-colors duration-150">
                            {work.title}
                          </h3>
                          <span className="text-xs font-medium text-[#78746C] group-hover:text-[#1E3A5F] transition-colors whitespace-nowrap shrink-0">
                            Detail →
                          </span>
                        </div>

                        <p className="text-sm sm:text-[15px] text-[#54514B] leading-[1.65] line-clamp-3">
                          {work.description}
                        </p>
                      </div>
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Section 3: Profil, Keahlian, Pendidikan & Pengalaman */}
      <section
        id="profil"
        className="scroll-mt-20 border-t border-[#E6E3DC] bg-[#F7F6F2] py-14 sm:py-20 lg:py-24"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
            {/* Left Column: Narrative + Skills & Hobbies */}
            <div className="lg:col-span-5">
              <p className="text-xs text-[#78746C] font-mono-tabular mb-2">
                02. Profil &amp; Latar Belakang
              </p>
              <h2
                className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#181715] mb-5"
                style={{ textWrap: 'balance' }}
              >
                Tentang {profile.displayName}
              </h2>
              <p className="text-[15px] text-[#54514B] leading-[1.75] mb-9">
                {profile.bio}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-8 border-t border-[#E6E3DC] pt-8">
                <div>
                  <h3 className="text-xs font-semibold text-[#78746C] mb-3">
                    Keahlian Utama
                  </h3>
                  <ul className="space-y-1">
                    {profile.skills.map((skill, idx) => (
                      <li
                        key={`${skill}-${idx}`}
                        className="flex items-center justify-between py-2.5 border-b border-[#E6E3DC] text-sm font-medium text-[#181715]"
                      >
                        <span>{skill}</span>
                        <span className="text-xs font-mono-tabular text-[#9A958B]">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-[#78746C] mb-3">
                    Minat &amp; Hobi
                  </h3>
                  <ul className="space-y-1">
                    {profile.hobbies.map((hobby, idx) => (
                      <li
                        key={`${hobby}-${idx}`}
                        className="flex items-center justify-between py-2.5 border-b border-[#E6E3DC] text-sm font-medium text-[#181715]"
                      >
                        <span>{hobby}</span>
                        <span className="text-xs font-mono-tabular text-[#9A958B]">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Right Column: Riwayat Pendidikan & Pengalaman */}
            <div className="lg:col-span-7 space-y-6 sm:space-y-8">
              <div className="bg-white border border-[#E6E3DC] rounded-2xl p-6 sm:p-8 lg:p-9">
                <p className="text-xs text-[#78746C] font-mono-tabular mb-1.5">
                  03. Rekam Akademik
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#181715] mb-5">
                  Riwayat Pendidikan
                </h3>
                <ol className="divide-y divide-[#ECEAE3]">
                  {profile.education.map((edu, idx) => (
                    <li
                      key={`${edu}-${idx}`}
                      className="py-3.5 first:pt-0 last:pb-0 flex items-baseline gap-4 sm:gap-5"
                    >
                      <span className="text-xs font-mono-tabular text-[#9A958B] shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="text-[15px] sm:text-base font-medium text-[#181715]">
                        {edu}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="bg-white border border-[#E6E3DC] rounded-2xl p-6 sm:p-8 lg:p-9">
                <p className="text-xs text-[#78746C] font-mono-tabular mb-1.5">
                  04. Kepemimpinan &amp; Organisasi
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#181715] mb-5">
                  Pengalaman
                </h3>
                <ol className="divide-y divide-[#ECEAE3]">
                  {profile.experience.map((exp, idx) => (
                    <li
                      key={`${exp}-${idx}`}
                      className="py-3.5 first:pt-0 last:pb-0 flex items-baseline gap-4 sm:gap-5"
                    >
                      <span className="text-xs font-mono-tabular text-[#9A958B] shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="text-[15px] sm:text-base font-medium text-[#181715] leading-relaxed">
                        {exp}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Kontak & Clean Footer (no admin link/button) */}
      <section
        id="kontak"
        className="scroll-mt-20 border-t border-[#E6E3DC] bg-white py-14 sm:py-18 lg:py-20"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 pb-12 border-b border-[#E6E3DC]">
            <div className="max-w-xl">
              <p className="text-xs text-[#78746C] font-mono-tabular mb-2">
                05. Kolaborasi &amp; Kontak
              </p>
              <h2
                className="font-display text-3xl sm:text-4xl font-semibold text-[#181715] mb-3"
                style={{ textWrap: 'balance' }}
              >
                Mari Berdiskusi Tentang Karya &amp; Kolaborasi
              </h2>
              <p className="text-sm sm:text-base text-[#54514B] leading-relaxed">
                Terbuka untuk dokumentasi fotografi, proyek desain grafis, dan kolaborasi kreatif.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={`mailto:${profile.email}`}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] text-sm font-medium text-white bg-[#1E3A5F] rounded-lg hover:bg-[#162C49] transition-colors whitespace-nowrap shrink-0"
              >
                <Mail className="w-4 h-4" />
                <span>Kirim Email</span>
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] text-sm font-medium text-[#181715] bg-[#F2F0EA] rounded-lg hover:bg-[#E7E4DC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedEmail ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-700" />
                    <span>Email Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-[#78746C]" />
                    <span>{profile.email}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <footer className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#78746C]">
            <p>© {new Date().getFullYear()} {profile.displayName}. Seluruh karya dilindungi.</p>
            <div className="flex flex-wrap items-center gap-4">
              <span>{profile.location}</span>
              {profile.instagram && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Instagram {profile.instagram}</span>
                </>
              )}
            </div>
          </footer>
        </div>
      </section>
    </main>
  );
}
