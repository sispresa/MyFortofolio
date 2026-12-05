import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useEffect } from 'react';
import type { PortfolioWork } from '../types';
import { ResilientImage } from './ResilientImage';

interface LightboxModalProps {
  works: PortfolioWork[];
  activeIndex: number | null;
  onClose: () => void;
  onSelectIndex: (index: number) => void;
}

export function LightboxModal({
  works,
  activeIndex,
  onClose,
  onSelectIndex,
}: LightboxModalProps) {
  const isOpen = activeIndex !== null && works[activeIndex] !== undefined;
  const activeWork = isOpen ? works[activeIndex!] : null;

  useEffect(() => {
    if (!isOpen || activeIndex === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowRight' && works.length > 1) {
        onSelectIndex((activeIndex + 1) % works.length);
      } else if (event.key === 'ArrowLeft' && works.length > 1) {
        onSelectIndex((activeIndex - 1 + works.length) % works.length);
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, activeIndex, works.length, onClose, onSelectIndex]);

  if (!isOpen || !activeWork || activeIndex === null) {
    return null;
  }

  const handlePrev = () => {
    onSelectIndex((activeIndex - 1 + works.length) % works.length);
  };

  const handleNext = () => {
    onSelectIndex((activeIndex + 1) % works.length);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={activeWork.title}
      className="fixed inset-0 z-50 bg-[#141311]/96 backdrop-blur-sm text-[#F7F6F2] flex flex-col"
    >
      {/* Top Bar inside Lightbox */}
      <div className="flex items-center justify-between px-4 sm:px-6 lg:px-10 py-3 sm:py-3.5 border-b border-white/10">
        <div className="flex items-center gap-2.5 sm:gap-3 text-xs text-stone-400 font-mono-tabular">
          <span className="text-[#D4AE60]">
            {String(activeIndex + 1).padStart(2, '0')} /{' '}
            {String(works.length).padStart(2, '0')}
          </span>
          <span aria-hidden="true">·</span>
          <span>{activeWork.category}</span>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup tampilan detail"
          className="inline-flex items-center justify-center gap-1.5 px-3 min-h-[44px] rounded-lg text-xs font-medium text-stone-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <span className="hidden sm:inline">Tutup</span>
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 items-center">
        {/* Image Canvas */}
        <div className="lg:col-span-8 min-h-[38vh] sm:min-h-[42vh] lg:h-[calc(100vh-110px)] flex items-center justify-center p-3 sm:p-6 lg:p-10 relative">
          <div className="w-full h-full flex items-center justify-center">
            <ResilientImage
              src={activeWork.imageUrl}
              alt={activeWork.title}
              className="max-h-[48vh] sm:max-h-[55vh] lg:max-h-full max-w-full object-contain rounded-lg shadow-2xl"
              fallbackTitle={activeWork.title}
            />
          </div>

          {works.length > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Karya sebelumnya"
                className="absolute left-2.5 sm:left-6 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-black/60 border border-white/15 text-white flex items-center justify-center hover:bg-black/85 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Karya berikutnya"
                className="absolute right-2.5 sm:right-6 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-black/60 border border-white/15 text-white flex items-center justify-center hover:bg-black/85 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
        </div>

        {/* Curatorial Description Sidebar */}
        <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-white/10 p-5 sm:p-8 lg:p-10 lg:h-full flex flex-col justify-center">
          <p className="text-xs text-stone-400 mb-2.5 sm:mb-3 flex flex-wrap items-center gap-2">
            <span className="text-[#D4AE60]">{activeWork.category}</span>
            {activeWork.year && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">{activeWork.year}</span>
              </>
            )}
            {activeWork.location && (
              <>
                <span aria-hidden="true">·</span>
                <span>{activeWork.location}</span>
              </>
            )}
          </p>

          <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold text-white tracking-tight mb-3.5 sm:mb-5">
            {activeWork.title}
          </h2>

          <p className="text-sm sm:text-[15px] text-stone-300 leading-[1.72] whitespace-pre-line mb-6 sm:mb-8">
            {activeWork.description}
          </p>

          {activeWork.cameraMeta && (
            <div className="pt-5 sm:pt-6 border-t border-white/10">
              <p className="text-xs text-stone-400 mb-1">Catatan Teknis &amp; Medium</p>
              <p className="text-sm text-stone-200 font-mono-tabular">
                {activeWork.cameraMeta}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
