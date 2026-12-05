import { onAuthStateChanged, type User } from 'firebase/auth';
import { useEffect, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LightboxModal } from './components/LightboxModal';
import { PublicPortfolio } from './components/PublicPortfolio';
import { TopBar } from './components/TopBar';
import { DEFAULT_PROFILE, INITIAL_WORKS } from './data/defaultPortfolio';
import { auth } from './firebase';
import {
  subscribeProfile,
  subscribePublishedWorks,
} from './services/portfolioService';
import type { PortfolioProfile, PortfolioWork } from './types';

function isAdminLocation(): boolean {
  if (typeof window === 'undefined') return false;
  const hash = window.location.hash.toLowerCase();
  const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '');
  return hash.startsWith('#/admin') || pathname === '/admin' || pathname.endsWith('/admin');
}

function PortfolioApp() {
  const [currentView, setCurrentView] = useState<'public' | 'admin'>(() =>
    isAdminLocation() ? 'admin' : 'public'
  );
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [publishedWorks, setPublishedWorks] = useState<PortfolioWork[]>([]);
  const [loadingWorks, setLoadingWorks] = useState(true);
  const [profile, setProfile] = useState<PortfolioProfile>(DEFAULT_PROFILE);
  const [loadingProfile, setLoadingProfile] = useState(true);

  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.location.pathname.toLowerCase().endsWith('/admin/')
    ) {
      window.history.replaceState(
        null,
        '',
        window.location.pathname.replace(/\/+$/, '') + window.location.hash
      );
    }
    const syncRoute = () => {
      setCurrentView(isAdminLocation() ? 'admin' : 'public');
    };
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  useEffect(() => {
    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;
    const canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonicalLink) {
      canonicalLink.href = canonicalUrl;
    }
    const ogUrlMeta = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (ogUrlMeta) {
      ogUrlMeta.content = canonicalUrl;
    }
    const robotsMeta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (currentView === 'admin') {
      document.title = `Ruang Admin — ${profile.displayName}`;
      if (robotsMeta) robotsMeta.content = 'noindex, nofollow';
    } else {
      document.title = `${profile.displayName} — Portofolio Fotografi & Desain Pamflet`;
      if (robotsMeta) robotsMeta.content = 'index, follow, max-image-preview:large';
    }
  }, [currentView, profile.displayName]);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return () => unsubAuth();
  }, []);

  useEffect(() => {
    let active = true;

    const safetyTimeout = window.setTimeout(() => {
      if (!active) return;
      setLoadingWorks(false);
      setLoadingProfile(false);
    }, 10000);

    const unsubWorks = subscribePublishedWorks(
      (works) => {
        if (!active) return;
        setPublishedWorks(works);
        setLoadingWorks(false);
      },
      () => {
        if (!active) return;
        setLoadingWorks(false);
      }
    );

    const unsubProfile = subscribeProfile(
      (nextProfile) => {
        if (!active) return;
        if (nextProfile) {
          setProfile(nextProfile);
        }
        setLoadingProfile(false);
      },
      () => {
        if (!active) return;
        setLoadingProfile(false);
      }
    );

    return () => {
      active = false;
      window.clearTimeout(safetyTimeout);
      unsubWorks();
      unsubProfile();
    };
  }, []);

  const navigateView = (view: 'public' | 'admin') => {
    setCurrentView(view);
    if (view === 'admin') {
      window.location.hash = '#/admin';
    } else {
      if (window.location.pathname.toLowerCase().startsWith('/admin')) {
        window.history.pushState(null, '', '/');
      } else {
        window.location.hash = '#/';
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // While Firestore is loading, keep works empty so old default images never flash before real data arrives.
  // Only fall back to INITIAL_WORKS after Firestore confirms there are no saved works.
  const displayedWorks = loadingWorks
    ? []
    : publishedWorks.length > 0
      ? publishedWorks
      : INITIAL_WORKS;

  const handleOpenWork = (workId: string) => {
    const idx = displayedWorks.findIndex((w) => w.id === workId);
    if (idx !== -1) {
      setLightboxIndex(idx);
    }
  };

  return (
    <div className="min-h-screen bg-[#0F0F0E] text-[#F5F2EB]">
      <TopBar
        brandName={profile.displayName}
        currentView={currentView}
        onNavigateView={navigateView}
      />

      {currentView === 'admin' ? (
        <AdminDashboard
          user={user}
          authReady={authReady}
          currentProfile={profile}
          onBackToPublic={() => navigateView('public')}
        />
      ) : (
        <PublicPortfolio
          profile={profile}
          works={displayedWorks}
          loadingWorks={loadingWorks}
          loadingProfile={loadingProfile}
          onOpenWork={handleOpenWork}
        />
      )}

      <LightboxModal
        works={displayedWorks}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onSelectIndex={setLightboxIndex}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <PortfolioApp />
    </ErrorBoundary>
  );
}
