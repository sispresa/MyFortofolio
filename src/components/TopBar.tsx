import { Menu, X } from 'lucide-react';
import { useState } from 'react';

interface TopBarProps {
  brandName: string;
  currentView: 'public' | 'admin';
  onNavigateView: (view: 'public' | 'admin') => void;
}

export function TopBar({ brandName, currentView, onNavigateView }: TopBarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleAnchorClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    if (currentView !== 'public') {
      onNavigateView('public');
      setTimeout(() => {
        if (sectionId === 'beranda') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
        }
      }, 80);
      return;
    }

    if (sectionId === 'beranda') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F7F6F2]/92 backdrop-blur-md border-b border-[#E6E3DC]">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-10 h-[72px] flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#/"
          onClick={(e) => {
            e.preventDefault();
            handleAnchorClick('beranda');
          }}
          className="font-display text-2xl sm:text-[1.65rem] font-semibold tracking-tight text-[#181715] whitespace-nowrap shrink-0"
        >
          {brandName}
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-8 text-sm font-medium text-[#54514B]"
        >
          <button
            type="button"
            onClick={() => handleAnchorClick('beranda')}
            className="hover:text-[#181715] transition-colors duration-150 py-1 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Beranda
          </button>
          <button
            type="button"
            onClick={() => handleAnchorClick('karya')}
            className="hover:text-[#181715] transition-colors duration-150 py-1 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Karya
          </button>
          <button
            type="button"
            onClick={() => handleAnchorClick('profil')}
            className="hover:text-[#181715] transition-colors duration-150 py-1 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Profil
          </button>
          <button
            type="button"
            onClick={() => handleAnchorClick('kontak')}
            className="hover:text-[#181715] transition-colors duration-150 py-1 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Kontak
          </button>
        </nav>

        {/* Zone 3: Single Visitor-First Action (no admin button shown publicly) */}
        <div className="flex items-center gap-3 shrink-0">
          {currentView === 'admin' ? (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigateView('public');
              }}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-medium text-white bg-[#181715] rounded-lg hover:bg-[#2F2D29] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F]"
            >
              Lihat Galeri
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleAnchorClick('kontak')}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-medium text-white bg-[#1E3A5F] rounded-lg hover:bg-[#162C49] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F]"
            >
              Hubungi Saya
            </button>
          )}

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-[#181715] hover:bg-[#ECEAE3] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Comfortable Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E6E3DC] bg-white px-5 py-4 space-y-1">
          <button
            type="button"
            onClick={() => handleAnchorClick('beranda')}
            className="flex items-center w-full text-left px-3 py-3 text-sm font-medium text-[#54514B] hover:text-[#181715] hover:bg-[#F7F6F2] rounded-lg transition-colors"
          >
            Beranda
          </button>
          <button
            type="button"
            onClick={() => handleAnchorClick('karya')}
            className="flex items-center w-full text-left px-3 py-3 text-sm font-medium text-[#54514B] hover:text-[#181715] hover:bg-[#F7F6F2] rounded-lg transition-colors"
          >
            Karya
          </button>
          <button
            type="button"
            onClick={() => handleAnchorClick('profil')}
            className="flex items-center w-full text-left px-3 py-3 text-sm font-medium text-[#54514B] hover:text-[#181715] hover:bg-[#F7F6F2] rounded-lg transition-colors"
          >
            Profil &amp; Riwayat
          </button>
          <button
            type="button"
            onClick={() => handleAnchorClick('kontak')}
            className="flex items-center w-full text-left px-3 py-3 text-sm font-medium text-[#54514B] hover:text-[#181715] hover:bg-[#F7F6F2] rounded-lg transition-colors"
          >
            Kontak
          </button>

          <div className="pt-3 mt-2 border-t border-[#ECEAE3]">
            {currentView === 'admin' ? (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigateView('public');
                }}
                className="w-full py-3 px-4 text-sm font-medium text-white bg-[#181715] rounded-lg hover:bg-[#2F2D29] transition-colors"
              >
                Lihat Galeri Publik
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleAnchorClick('kontak')}
                className="w-full py-3 px-4 text-sm font-medium text-white bg-[#1E3A5F] rounded-lg hover:bg-[#162C49] transition-colors"
              >
                Hubungi Saya
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
