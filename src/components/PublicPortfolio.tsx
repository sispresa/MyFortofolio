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

  const handleJumpToGalleryCategory = (category: CategoryFilter) => {
    setSelectedCategory(category);
    document.getElementById('karya')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleJumpToSection = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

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
    <main className="bg-[#0F0F0E] text-[#F5F2EB]">
      {/* Section 1: Deep Obsidian Exhibition Hero */}
      <section className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-10 pt-8 pb-12 sm:pt-12 sm:pb-16 lg:pt-14 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 items-stretch">
          {/* Left Column: Framed Portrait Lockup + Headline + Quick Actions */}
          <div className="lg:col-span-6 flex flex-col justify-between py-1 sm:py-2">
            <div>
              <div className="flex items-center gap-4 mb-6 sm:mb-7">
                <div className="w-16 h-16 sm:w-[74px] sm:h-[74px] rounded-2xl overflow-hidden bg-[#EAE6DD] p-0.5 border border-[#D4AE60]/45 shadow-lg shrink-0">
                  <ResilientImage
                    src={profile.avatarUrl}
                    alt={`Foto profil ${profile.displayName}`}
                    className="w-full h-full object-cover object-top rounded-[14px]"
                    fallbackTitle={profile.displayName}
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-display text-xl sm:text-2xl font-semibold text-[#F5F2EB] truncate tracking-[0.01em]">
                    {profile.displayName}
                  </p>
                  <p className="text-xs sm:text-sm text-[#B8B2A6] truncate">
                    {profile.location}
                  </p>
                </div>
              </div>

              <h1
                className="font-display text-4xl sm:text-5xl lg:text-[3.65rem] font-semibold leading-[1.08] tracking-tight text-[#F5F2EB] mb-5"
                style={{ textWrap: 'balance' }}
              >
                {profile.tagline}
              </h1>

              <p className="text-[15px] sm:text-[17px] text-[#C2BCB0] leading-[1.72] tracking-[0.005em] max-w-xl mb-8">
                {profile.bio}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-1">
              <button
                type="button"
                onClick={() => handleJumpToGalleryCategory('Semua')}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] text-sm font-semibold text-[#111110] bg-[#D4AE60] rounded-lg hover:bg-[#E0BE76] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AE60]"
              >
                <span>Jelajahi Galeri Karya</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => handleJumpToGalleryCategory('Pamflet')}
                className="inline-flex items-center justify-center px-4 py-3 min-h-[44px] text-sm font-medium text-[#F5F2EB] bg-[#1A1916] border border-[#322F2A] rounded-lg hover:border-[#D4AE60]/60 hover:bg-[#23211D] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Koleksi Pamflet
              </button>

              <a
                href="#profil"
                className="inline-flex items-center min-h-[44px] px-2 text-sm font-medium text-[#C8C2B6] hover:text-[#D4AE60] transition-colors duration-150 underline underline-offset-4 decoration-[#45413A] hover:decoration-[#D4AE60] whitespace-nowrap shrink-0"
              >
                Profil Lengkap
              </a>
            </div>
          </div>

          {/* Right Column: Velvet Obsidian Museum Frame */}
          <div className="lg:col-span-6 flex">
            {heroWork ? (
              <button
                type="button"
                onClick={() => onOpenWork(heroWork.id)}
                className="group w-full flex flex-col text-left bg-[#171614] p-3 sm:p-4 border border-[#2C2A25] hover:border-[#D4AE60]/45 rounded-2xl shadow-[0_18px_45px_rgba(0,0,0,0.45)] transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AE60]"
              >
                <div className="relative flex-1 min-h-[260px] sm:min-h-[360px] lg:min-h-[400px] w-full overflow-hidden rounded-xl bg-[#22201C]">
                  <ResilientImage
                    src={heroWork.imageUrl}
                    alt={heroWork.title}
                    className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                    fallbackTitle={heroWork.title}
                  />
                </div>
                <div className="pt-4 px-1 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs text-[#A8A298] flex items-center gap-2">
                      <span className="text-[#D4AE60]">Karya Pilihan</span>
                      <span aria-hidden="true">·</span>
                      <span>{heroWork.category}</span>
                      {heroWork.location && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{heroWork.location}</span>
                        </>
                      )}
                    </p>
                    <p className="font-display text-xl sm:text-2xl font-semibold text-[#F5F2EB] truncate mt-0.5">
                      {heroWork.title}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-[#D4AE60] whitespace-nowrap shrink-0">
                    Buka Detail →
                  </span>
                </div>
              </button>
            ) : (
              <div className="w-full min-h-[320px] bg-[#171614] border border-[#2C2A25] rounded-2xl flex items-center justify-center p-8 text-center">
                <p className="text-sm text-[#A8A298]">
                  Belum ada karya yang dipublikasikan.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Interactive Pamphlet Guide Strip */}
        <div className="mt-10 sm:mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={() => handleJumpToGalleryCategory('Fotografi')}
            className="text-left bg-[#161513] border border-[#2A2824] rounded-xl p-4 sm:p-5 hover:border-[#D4AE60]/55 hover:bg-[#1C1B18] transition-colors duration-150 cursor-pointer"
          >
            <p className="text-xs font-mono-tabular text-[#D4AE60] mb-1">
              01 · Fotografi
            </p>
            <p className="text-sm font-semibold text-[#F5F2EB] mb-1">
              Galeri Foto Pesisir
            </p>
            <p className="text-xs text-[#A8A298]">
              {works.filter((w) => w.category === 'Fotografi').length} karya terpublikasi
            </p>
          </button>

          <button
            type="button"
            onClick={() => handleJumpToGalleryCategory('Pamflet')}
            className="text-left bg-[#161513] border border-[#2A2824] rounded-xl p-4 sm:p-5 hover:border-[#D4AE60]/55 hover:bg-[#1C1B18] transition-colors duration-150 cursor-pointer"
          >
            <p className="text-xs font-mono-tabular text-[#D4AE60] mb-1">
              02 · Pamflet
            </p>
            <p className="text-sm font-semibold text-[#F5F2EB] mb-1">
              Desain Pamflet &amp; Poster
            </p>
            <p className="text-xs text-[#A8A298]">
              {works.filter((w) => w.category === 'Pamflet').length} pamflet terpublikasi
            </p>
          </button>

          <button
            type="button"
            onClick={() => handleJumpToSection('profil')}
            className="text-left bg-[#161513] border border-[#2A2824] rounded-xl p-4 sm:p-5 hover:border-[#D4AE60]/55 hover:bg-[#1C1B18] transition-colors duration-150 cursor-pointer"
          >
            <p className="text-xs font-mono-tabular text-[#D4AE60] mb-1">
              03 · Profil
            </p>
            <p className="text-sm font-semibold text-[#F5F2EB] mb-1">
              Pendidikan &amp; Pengalaman
            </p>
            <p className="text-xs text-[#A8A298]">
              {profile.skills.slice(0, 2).join(' & ')}
            </p>
          </button>

          <button
            type="button"
            onClick={() => handleJumpToSection('kontak')}
            className="text-left bg-[#161513] border border-[#2A2824] rounded-xl p-4 sm:p-5 hover:border-[#D4AE60]/55 hover:bg-[#1C1B18] transition-colors duration-150 cursor-pointer"
          >
            <p className="text-xs font-mono-tabular text-[#D4AE60] mb-1">
              04 · Kontak
            </p>
            <p className="text-sm font-semibold text-[#F5F2EB] mb-1">
              Kolaborasi &amp; Pesan
            </p>
            <p className="text-xs text-[#A8A298] truncate">
              {profile.email}
            </p>
          </button>
        </div>
      </section>

      {/* Section 2: Warm Museum Alabaster Gallery */}
      <section
        id="karya"
        className="scroll-mt-20 bg-[#F3EFE7] text-[#181715] py-14 sm:py-20 lg:py-24"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-12">
            <div>
              <p className="text-xs text-[#7D5D22] font-mono-tabular font-medium mb-2">
                01. Galeri Terkurasi
              </p>
              <h2
                className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold tracking-tight text-[#181715]"
                style={{ textWrap: 'balance' }}
              >
                Kumpulan Foto, Pamflet &amp; Karya Visual
              </h2>
            </div>

            <div className="max-w-full overflow-x-auto no-scrollbar self-start md:self-auto">
              <div
                role="tablist"
                aria-label="Filter kategori karya"
                className="inline-flex items-center gap-1 p-1 bg-[#E7E1D5] rounded-lg"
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
                          ? 'bg-[#181715] text-[#F5F2EB] shadow-xs'
                          : 'text-[#524E46] hover:text-[#181715]'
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
                  className="bg-[#E7E1D5] rounded-2xl aspect-[4/3] animate-pulse"
                />
              ))}
            </div>
          ) : filteredWorks.length === 0 ? (
            <div className="border border-[#DFD9CC] rounded-2xl p-10 sm:p-12 text-center bg-white">
              <p className="font-display text-2xl text-[#181715] mb-2">
                Belum ada karya pada kategori {selectedCategory}
              </p>
              <p className="text-sm text-[#524E46] mb-6">
                Pilih kategori lain untuk melihat koleksi karya yang sudah dipublikasikan.
              </p>
              <button
                type="button"
                onClick={() => setSelectedCategory('Semua')}
                className="px-5 py-2.5 min-h-[40px] text-xs font-medium text-[#F5F2EB] bg-[#181715] rounded-lg hover:bg-[#2B2925] transition-colors cursor-pointer"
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
                        className="group w-full text-left bg-white border border-[#E2DDD3] rounded-2xl p-3 sm:p-4 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center shadow-[0_8px_28px_rgba(24,23,21,0.04)] hover:shadow-[0_14px_36px_rgba(24,23,21,0.08)] transition-shadow duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8A6828]"
                      >
                        <div className="lg:col-span-7 aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#EAE5DA]">
                          <ResilientImage
                            src={work.imageUrl}
                            alt={work.title}
                            className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                            fallbackTitle={work.title}
                          />
                        </div>
                        <div className="lg:col-span-5 px-2 sm:px-3 py-2">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B655B] mb-3">
                            <span className="font-mono-tabular text-[#7D5D22] font-medium">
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
                          <h3 className="font-display text-3xl lg:text-4xl font-semibold text-[#181715] group-hover:text-[#7D5D22] transition-colors duration-150 mb-3">
                            {work.title}
                          </h3>
                          <p className="text-[15px] text-[#524E46] leading-[1.7] line-clamp-4 mb-5">
                            {work.description}
                          </p>
                          <span className="text-xs font-semibold text-[#7D5D22]">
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
                      className="group w-full text-left block bg-white border border-[#E2DDD3] rounded-2xl p-3 sm:p-4 shadow-[0_6px_24px_rgba(24,23,21,0.03)] hover:shadow-[0_14px_34px_rgba(24,23,21,0.08)] transition-shadow duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8A6828]"
                    >
                      <div className="w-full overflow-hidden rounded-xl bg-[#EAE5DA] aspect-[4/3]">
                        <ResilientImage
                          src={work.imageUrl}
                          alt={work.title}
                          className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                          fallbackTitle={work.title}
                        />
                      </div>

                      <div className="pt-4 px-1.5 pb-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B655B] mb-2">
                          <span className="font-mono-tabular text-[#7D5D22] font-medium">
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
                          <h3 className="font-display text-2xl lg:text-[1.75rem] font-semibold text-[#181715] group-hover:text-[#7D5D22] transition-colors duration-150">
                            {work.title}
                          </h3>
                          <span className="text-xs font-medium text-[#6B655B] group-hover:text-[#7D5D22] transition-colors whitespace-nowrap shrink-0">
                            Detail →
                          </span>
                        </div>

                        <p className="text-sm sm:text-[15px] text-[#524E46] leading-[1.65] line-clamp-3">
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

      {/* Section 3: Deep Velvet Charcoal Profil & CV */}
      <section
        id="profil"
        className="scroll-mt-20 bg-[#151412] text-[#F5F2EB] py-14 sm:py-20 lg:py-24"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Left Column: Framed Portrait + Bio + Skills & Hobbies */}
            <div className="lg:col-span-5">
              <div className="bg-[#1C1B18] border border-[#2C2A25] rounded-2xl p-5 sm:p-6 mb-8">
                <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-5 items-start sm:items-center lg:items-start xl:items-center">
                  <div className="w-32 sm:w-36 aspect-[3/4] rounded-xl overflow-hidden bg-[#EAE6DD] p-1 border border-[#D4AE60]/35 shrink-0">
                    <ResilientImage
                      src={profile.avatarUrl}
                      alt={`Potret ${profile.displayName}`}
                      className="w-full h-full object-cover object-top rounded-lg"
                      fallbackTitle={profile.displayName}
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-[#D4AE60] font-mono-tabular mb-1.5">
                      02. Profil Kreator
                    </p>
                    <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F2EB] mb-2">
                      {profile.displayName}
                    </h2>
                    <p className="text-xs text-[#B8B2A6] leading-relaxed">
                      {profile.location}
                    </p>
                  </div>
                </div>

                <p className="text-[15px] text-[#C8C2B6] leading-[1.72] tracking-[0.005em] mt-5 pt-5 border-t border-[#2C2A25]">
                  {profile.bio}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-8">
                <div>
                  <h3 className="text-xs font-semibold text-[#D4AE60] mb-3">
                    Keahlian Utama
                  </h3>
                  <ul className="space-y-1">
                    {profile.skills.map((skill, idx) => (
                      <li
                        key={`${skill}-${idx}`}
                        className="flex items-center justify-between py-2.5 border-b border-[#2A2824] text-sm font-medium text-[#F5F2EB]"
                      >
                        <span>{skill}</span>
                        <span className="text-xs font-mono-tabular text-[#8F897D]">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-[#D4AE60] mb-3">
                    Minat &amp; Hobi
                  </h3>
                  <ul className="space-y-1">
                    {profile.hobbies.map((hobby, idx) => (
                      <li
                        key={`${hobby}-${idx}`}
                        className="flex items-center justify-between py-2.5 border-b border-[#2A2824] text-sm font-medium text-[#F5F2EB]"
                      >
                        <span>{hobby}</span>
                        <span className="text-xs font-mono-tabular text-[#8F897D]">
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
              <div className="bg-[#1C1B18] border border-[#2C2A25] rounded-2xl p-6 sm:p-8 lg:p-9">
                <p className="text-xs text-[#D4AE60] font-mono-tabular mb-1.5">
                  03. Rekam Akademik
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F2EB] mb-5">
                  Riwayat Pendidikan
                </h3>
                <ol className="divide-y divide-[#2A2824]">
                  {profile.education.map((edu, idx) => (
                    <li
                      key={`${edu}-${idx}`}
                      className="py-3.5 first:pt-0 last:pb-0 flex items-baseline gap-4 sm:gap-5"
                    >
                      <span className="text-xs font-mono-tabular text-[#D4AE60] shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="text-[15px] sm:text-base font-medium text-[#F5F2EB]">
                        {edu}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="bg-[#1C1B18] border border-[#2C2A25] rounded-2xl p-6 sm:p-8 lg:p-9">
                <p className="text-xs text-[#D4AE60] font-mono-tabular mb-1.5">
                  04. Kepemimpinan &amp; Organisasi
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F2EB] mb-5">
                  Pengalaman
                </h3>
                <ol className="divide-y divide-[#2A2824]">
                  {profile.experience.map((exp, idx) => (
                    <li
                      key={`${exp}-${idx}`}
                      className="py-3.5 first:pt-0 last:pb-0 flex items-baseline gap-4 sm:gap-5"
                    >
                      <span className="text-xs font-mono-tabular text-[#D4AE60] shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="text-[15px] sm:text-base font-medium text-[#F5F2EB] leading-relaxed">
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

      {/* Section 4: Alabaster Contact Band + Obsidian Quiet Footer */}
      <section
        id="kontak"
        className="scroll-mt-20 bg-[#F3EFE7] text-[#181715] py-14 sm:py-18 lg:py-20"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-xl">
              <p className="text-xs text-[#7D5D22] font-mono-tabular font-medium mb-2">
                05. Kolaborasi &amp; Kontak
              </p>
              <h2
                className="font-display text-3xl sm:text-4xl font-semibold text-[#181715] mb-3"
                style={{ textWrap: 'balance' }}
              >
                Mari Berdiskusi Tentang Karya &amp; Kolaborasi
              </h2>
              <p className="text-sm sm:text-base text-[#524E46] leading-relaxed">
                Terbuka untuk dokumentasi fotografi, pembuatan pamflet, dan proyek desain grafis.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={`mailto:${profile.email}`}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] text-sm font-medium text-[#F5F2EB] bg-[#181715] rounded-lg hover:bg-[#2B2925] transition-colors whitespace-nowrap shrink-0"
              >
                <Mail className="w-4 h-4 text-[#D4AE60]" />
                <span>Kirim Email</span>
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] text-sm font-medium text-[#181715] bg-white border border-[#DED8CB] rounded-lg hover:bg-[#EAE5DA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedEmail ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-700" />
                    <span>Email Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-[#7D5D22]" />
                    <span>{profile.email}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-[#0F0F0E] border-t border-[#262420] text-[#A8A298] py-8">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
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
        </div>
      </footer>
    </main>
  );
}
