import { signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  ArrowLeft,
  Check,
  Edit3,
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
  Lock,
  LogOut,
  Plus,
  ShieldAlert,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { DEFAULT_AVATAR_URL, DEFAULT_PROFILE } from '../data/defaultPortfolio';
import { ADMIN_EMAIL, auth, googleProvider } from '../firebase';
import {
  checkProfileExists,
  createWork,
  deleteWork,
  saveProfile,
  seedInitialPortfolio,
  subscribeAllWorksForAdmin,
  toggleWorkField,
  updateWork,
  validateWorkForm,
} from '../services/portfolioService';
import {
  VALIDATION_LIMITS,
  WORK_CATEGORIES,
  type PortfolioProfile,
  type PortfolioWork,
  type WorkCategory,
  type WorkFormValues,
} from '../types';
import { compressImageToDataUrl } from '../utils/imageCompressor';
import { ResilientImage } from './ResilientImage';

interface AdminDashboardProps {
  user: User | null;
  authReady: boolean;
  currentProfile: PortfolioProfile;
  onBackToPublic: () => void;
}

type AdminTab = 'works' | 'profile';
type WorkFilter = 'all' | 'published' | 'draft';

function createEmptyForm(nextOrder: number): WorkFormValues {
  return {
    title: '',
    description: '',
    category: 'Fotografi',
    imageUrl: '',
    location: 'Pagatan',
    year: String(new Date().getFullYear()),
    cameraMeta: '',
    featured: false,
    published: true,
    displayOrder: nextOrder,
  };
}

export function AdminDashboard({
  user,
  authReady,
  currentProfile,
  onBackToPublic,
}: AdminDashboardProps) {
  const isOwner =
    Boolean(user) &&
    user?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase() &&
    Boolean(user?.emailVerified);

  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>('works');
  const [adminWorks, setAdminWorks] = useState<PortfolioWork[]>([]);
  const [loadingWorks, setLoadingWorks] = useState(true);
  const [workFilter, setWorkFilter] = useState<WorkFilter>('all');

  const [composerOpen, setComposerOpen] = useState(false);
  const [editingWorkId, setEditingWorkId] = useState<string | null>(null);
  const [formValues, setFormValues] = useState<WorkFormValues>(() =>
    createEmptyForm(1)
  );
  const [imageSourceMode, setImageSourceMode] = useState<'upload' | 'url'>('upload');
  const [compressing, setCompressing] = useState(false);
  const [compressionInfo, setCompressionInfo] = useState<string | null>(null);
  const [savingWork, setSavingWork] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);

  const [profileForm, setProfileForm] = useState<PortfolioProfile>(currentProfile);
  const [compressingAvatar, setCompressingAvatar] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  const autoSyncAttemptedRef = useRef(false);

  useEffect(() => {
    setProfileForm(currentProfile);
  }, [currentProfile]);

  useEffect(() => {
    if (!isOwner || !user) {
      setAdminWorks([]);
      setLoadingWorks(false);
      return;
    }

    setLoadingWorks(true);
    const unsub = subscribeAllWorksForAdmin(
      (works) => {
        setAdminWorks(works);
        setLoadingWorks(false);

        if (works.length === 0 && !autoSyncAttemptedRef.current) {
          autoSyncAttemptedRef.current = true;
          checkProfileExists()
            .then((exists) => {
              if (!exists) {
                return seedInitialPortfolio(user.uid).then(() => {
                  showToast('Data awal otomatis disinkronkan ke semua perangkat.');
                });
              }
              return undefined;
            })
            .catch(() => {
              // Silent fallback; manual button remains available
            });
        }
      },
      (err) => {
        setLoadingWorks(false);
        setFormError(err.message);
      }
    );
    return () => unsub();
  }, [isOwner, user]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3200);
  };

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setAuthBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Gagal masuk dengan Google. Pastikan popup tidak diblokir.';
      setAuthError(message);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const handleOpenCreate = () => {
    setEditingWorkId(null);
    setFormValues(createEmptyForm(adminWorks.length + 1));
    setImageSourceMode('upload');
    setCompressionInfo(null);
    setFormError(null);
    setComposerOpen(true);
  };

  const handleOpenEdit = (work: PortfolioWork) => {
    setEditingWorkId(work.id);
    setFormValues({
      title: work.title,
      description: work.description,
      category: work.category,
      imageUrl: work.imageUrl,
      location: work.location,
      year: work.year,
      cameraMeta: work.cameraMeta,
      featured: work.featured,
      published: work.published,
      displayOrder: work.displayOrder,
    });
    setImageSourceMode(work.imageUrl.startsWith('data:image/') ? 'upload' : 'url');
    setCompressionInfo(null);
    setFormError(null);
    setComposerOpen(true);
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setFormError(null);
    setCompressing(true);
    try {
      const result = await compressImageToDataUrl(file);
      setFormValues((prev) => ({ ...prev, imageUrl: result.dataUrl }));
      setCompressionInfo(
        `${result.width}×${result.height} px · ${Math.round(result.sizeBytes / 1024)} KB siap disimpan`
      );
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Gagal memproses foto.'
      );
    } finally {
      setCompressing(false);
      event.target.value = '';
    }
  };

  const handleSubmitWork = async (event: FormEvent) => {
    event.preventDefault();
    if (!user) return;
    setFormError(null);

    const validationError = validateWorkForm(formValues);
    if (validationError) {
      setFormError(validationError);
      return;
    }

    setSavingWork(true);
    try {
      if (editingWorkId) {
        await updateWork(editingWorkId, formValues);
        showToast('Perubahan karya berhasil disimpan.');
      } else {
        await createWork(formValues, user.uid);
        showToast('Karya baru berhasil ditambahkan ke portofolio.');
      }
      setComposerOpen(false);
      setEditingWorkId(null);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Gagal menyimpan karya.'
      );
    } finally {
      setSavingWork(false);
    }
  };

  const handleConfirmDelete = async (workId: string) => {
    setDeletingId(workId);
    try {
      await deleteWork(workId);
      setConfirmDeleteId(null);
      showToast('Karya berhasil dihapus.');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Gagal menghapus karya.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleToggleField = async (
    work: PortfolioWork,
    field: 'published' | 'featured'
  ) => {
    try {
      await toggleWorkField(work.id, field, !work[field]);
      showToast(
        field === 'published'
          ? !work.published
            ? 'Karya dipublikasikan ke galeri.'
            : 'Karya disembunyikan sebagai draf.'
          : !work.featured
            ? 'Karya ditandai sebagai pilihan utama.'
            : 'Status pilihan utama dilepas.'
      );
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Gagal memperbarui status karya.'
      );
    }
  };

  const handleSeedInitial = async () => {
    if (!user) return;
    setSeeding(true);
    setFormError(null);
    try {
      await seedInitialPortfolio(user.uid);
      showToast('2 karya awal dan profil berhasil disinkronkan ke database.');
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Gagal menyinkronkan data awal.'
      );
    } finally {
      setSeeding(false);
    }
  };

  const handleAvatarFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setProfileError(null);
    setCompressingAvatar(true);
    try {
      const result = await compressImageToDataUrl(file);
      setProfileForm((prev) => ({ ...prev, avatarUrl: result.dataUrl }));
      showToast('Foto profil siap. Klik "Simpan Perubahan Profil" untuk menerapkan.');
    } catch (err) {
      setProfileError(
        err instanceof Error ? err.message : 'Gagal memproses foto profil.'
      );
    } finally {
      setCompressingAvatar(false);
      event.target.value = '';
    }
  };

  const handleSaveProfile = async (event: FormEvent) => {
    event.preventDefault();
    if (!user) return;
    setProfileError(null);
    setSavingProfile(true);
    try {
      await saveProfile(profileForm, user.uid);
      showToast('Profil & rekam jejak berhasil diperbarui.');
    } catch (err) {
      setProfileError(
        err instanceof Error ? err.message : 'Gagal menyimpan profil.'
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const updateListField = (
    key: 'education' | 'experience' | 'skills' | 'hobbies',
    index: number,
    value: string
  ) => {
    setProfileForm((prev) => {
      const next = [...prev[key]];
      next[index] = value;
      return { ...prev, [key]: next };
    });
  };

  const addListItem = (key: 'education' | 'experience' | 'skills' | 'hobbies') => {
    setProfileForm((prev) => {
      if (prev[key].length >= VALIDATION_LIMITS.LIST_MAX_ITEMS) return prev;
      return { ...prev, [key]: [...prev[key], ''] };
    });
  };

  const removeListItem = (
    key: 'education' | 'experience' | 'skills' | 'hobbies',
    index: number
  ) => {
    setProfileForm((prev) => ({
      ...prev,
      [key]: prev[key].filter((_, i) => i !== index),
    }));
  };

  if (!authReady) {
    return (
      <div className="min-h-[calc(100vh-72px)] bg-[#0F0F0E] flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-sm text-[#B8B2A6]">
          <Loader2 className="w-4 h-4 animate-spin text-[#D4AE60]" />
          <span>Memeriksa sesi autentikasi...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[calc(100vh-72px)] bg-[#0F0F0E] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#171614] border border-[#2C2A25] rounded-2xl p-8 sm:p-10 shadow-2xl">
          <div className="w-11 h-11 rounded-xl bg-[#22201C] border border-[#322F2A] flex items-center justify-center mb-6">
            <Lock className="w-5 h-5 text-[#D4AE60]" />
          </div>

          <p className="text-xs text-[#D4AE60] font-mono-tabular mb-2">
            Akses Terproteksi
          </p>
          <h1 className="font-display text-3xl font-semibold text-[#F5F2EB] mb-3">
            Ruang Admin Portofolio
          </h1>
          <p className="text-sm text-[#B8B2A6] leading-relaxed mb-6">
            Halaman ini dikhususkan hanya untuk pemilik portofolio (
            <span className="font-medium text-[#F5F2EB]">{ADMIN_EMAIL}</span>)
            untuk menambah foto karya, menulis deskripsi, dan memperbarui profil di semua perangkat.
          </p>

          {authError && (
            <div className="mb-5 p-3.5 rounded-lg bg-red-950/60 border border-red-800/60 text-xs text-red-200 leading-relaxed">
              {authError}
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={authBusy}
            className="w-full py-3 px-5 min-h-[44px] text-sm font-semibold text-[#111110] bg-[#D4AE60] rounded-lg hover:bg-[#E0BE76] disabled:opacity-60 transition-colors flex items-center justify-center gap-2.5 cursor-pointer"
          >
            {authBusy ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Menghubungkan...</span>
              </>
            ) : (
              <span>Masuk dengan Akun Google Pemilik</span>
            )}
          </button>

          <button
            type="button"
            onClick={onBackToPublic}
            className="mt-4 w-full py-2.5 px-4 min-h-[44px] text-xs font-medium text-[#A8A298] hover:text-[#F5F2EB] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Galeri Portofolio</span>
          </button>
        </div>
      </div>
    );
  }

  if (!isOwner) {
    return (
      <div className="min-h-[calc(100vh-72px)] bg-[#0F0F0E] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#171614] border border-[#2C2A25] rounded-2xl p-8 sm:p-10 shadow-2xl">
          <div className="w-11 h-11 rounded-xl bg-red-950/70 border border-red-800/60 flex items-center justify-center mb-6">
            <ShieldAlert className="w-5 h-5 text-red-400" />
          </div>

          <p className="text-xs text-red-400 font-medium mb-2">
            Akses Ditolak
          </p>
          <h1 className="font-display text-3xl font-semibold text-[#F5F2EB] mb-3">
            Bukan Akun Pemilik
          </h1>
          <p className="text-sm text-[#B8B2A6] leading-relaxed mb-6">
            Anda masuk sebagai{' '}
            <span className="font-medium text-[#F5F2EB]">{user.email}</span>.
            Halaman admin hanya dapat diakses oleh akun pemilik resmi (
            <span className="font-medium text-[#F5F2EB]">{ADMIN_EMAIL}</span>).
          </p>

          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full py-2.5 px-4 min-h-[44px] text-sm font-semibold text-[#111110] bg-[#D4AE60] rounded-lg hover:bg-[#E0BE76] transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Keluar &amp; Ganti Akun</span>
            </button>
            <button
              type="button"
              onClick={onBackToPublic}
              className="w-full py-2.5 px-4 min-h-[44px] text-xs font-medium text-[#A8A298] hover:text-[#F5F2EB] transition-colors cursor-pointer"
            >
              Kembali ke Galeri Publik
            </button>
          </div>
        </div>
      </div>
    );
  }

  const filteredAdminWorks = adminWorks.filter((w) => {
    if (workFilter === 'published') return w.published;
    if (workFilter === 'draft') return !w.published;
    return true;
  });

  return (
    <div className="min-h-[calc(100vh-72px)] bg-[#F3EFE7] py-10 lg:py-14">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-10">
        {/* Studio Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-[#E6E3DC]">
          <div>
            <p className="text-xs text-[#78746C] mb-1.5 flex items-center gap-2">
              <span>Ruang Admin Pemilik</span>
              <span aria-hidden="true">·</span>
              <span>{user.email}</span>
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#181715]">
              Kelola Karya &amp; Portofolio
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {activeTab === 'works' && (
              <button
                type="button"
                onClick={handleOpenCreate}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] text-xs font-medium text-white bg-[#181715] rounded-lg hover:bg-[#2C2A25] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Karya Baru</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] text-xs font-medium text-[#54514B] bg-white border border-[#E6E3DC] rounded-lg hover:bg-[#EFECE6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>

        {/* Toast Notification */}
        {toastMessage && (
          <div className="mt-6 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2.5">
            <Check className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Global Error */}
        {formError && !composerOpen && (
          <div className="mt-6 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
            {formError}
          </div>
        )}

        {/* Admin Section Tabs */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex items-center gap-1 p-1 bg-[#EAE7DF] rounded-lg">
            <button
              type="button"
              onClick={() => setActiveTab('works')}
              className={`px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'works'
                  ? 'bg-white text-[#181715] shadow-xs'
                  : 'text-[#54514B] hover:text-[#181715]'
              }`}
            >
              Koleksi Karya ({adminWorks.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className={`px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'profile'
                  ? 'bg-white text-[#181715] shadow-xs'
                  : 'text-[#54514B] hover:text-[#181715]'
              }`}
            >
              Profil &amp; Riwayat CV
            </button>
          </div>

          {activeTab === 'works' && (
            <div className="inline-flex items-center gap-1 p-1 bg-white border border-[#E6E3DC] rounded-lg">
              {(
                [
                  { id: 'all', label: 'Semua' },
                  { id: 'published', label: 'Terpublikasi' },
                  { id: 'draft', label: 'Draf' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setWorkFilter(item.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    workFilter === item.id
                      ? 'bg-[#F2F0EA] text-[#181715]'
                      : 'text-[#78746C] hover:text-[#181715]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Tab 1: Works Manager */}
        {activeTab === 'works' && (
          <div className="mt-8 space-y-8">
            {!loadingWorks && adminWorks.length === 0 && (
              <div className="bg-white border border-[#E6E3DC] rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#181715] mb-1.5">
                    Database Karya Masih Kosong
                  </h2>
                  <p className="text-sm text-[#54514B] max-w-2xl">
                    Anda dapat langsung menyinkronkan 2 foto karya awal (Mutiara Beach &amp; Pantai Mercusuar Pagatan) beserta data CV Anda ke database agar bisa diedit atau dihapus kapan saja.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleSeedInitial}
                  disabled={seeding}
                  className="px-5 py-2.5 min-h-[42px] text-xs font-medium text-white bg-[#181715] rounded-lg hover:bg-[#2F2D29] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {seeding ? 'Menyinkronkan...' : 'Simpan 2 Karya Awal ke Database'}
                </button>
              </div>
            )}

            {composerOpen && (
              <form
                onSubmit={handleSubmitWork}
                className="bg-white border border-[#E6E3DC] rounded-2xl p-6 sm:p-8 space-y-6"
              >
                <div className="flex items-center justify-between border-b border-[#ECEAE3] pb-4">
                  <div>
                    <h2 className="font-display text-2xl font-semibold text-[#181715]">
                      {editingWorkId ? 'Edit Detail Karya' : 'Tambah Karya Baru'}
                    </h2>
                    <p className="text-xs text-[#78746C] mt-0.5">
                      Unggah foto dari perangkat Anda atau tempel tautan gambar, lalu lengkapi deskripsi karya.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setComposerOpen(false)}
                    className="px-3 py-1.5 text-xs font-medium text-[#54514B] hover:text-[#181715] cursor-pointer"
                  >
                    Batal
                  </button>
                </div>

                {formError && (
                  <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                    {formError}
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  <div className="lg:col-span-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-[#181715]">
                        Foto Karya
                      </label>
                      <div className="inline-flex items-center gap-1 p-0.5 bg-[#F2F0EA] rounded-md">
                        <button
                          type="button"
                          onClick={() => setImageSourceMode('upload')}
                          className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors cursor-pointer ${
                            imageSourceMode === 'upload'
                              ? 'bg-white text-[#181715] shadow-xs'
                              : 'text-[#54514B]'
                          }`}
                        >
                          Upload File
                        </button>
                        <button
                          type="button"
                          onClick={() => setImageSourceMode('url')}
                          className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors cursor-pointer ${
                            imageSourceMode === 'url'
                              ? 'bg-white text-[#181715] shadow-xs'
                              : 'text-[#54514B]'
                          }`}
                        >
                          URL Gambar
                        </button>
                      </div>
                    </div>

                    {imageSourceMode === 'upload' ? (
                      <label className="block border border-dashed border-[#C9C4B9] rounded-xl p-5 text-center hover:border-[#181715] transition-colors cursor-pointer bg-[#F3EFE7]/70">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileChange}
                          className="sr-only"
                        />
                        {compressing ? (
                          <div className="py-4 flex flex-col items-center gap-2 text-xs text-[#54514B]">
                            <Loader2 className="w-5 h-5 animate-spin text-[#181715]" />
                            <span>Mengoptimalkan ukuran foto...</span>
                          </div>
                        ) : (
                          <div className="py-3 flex flex-col items-center gap-2">
                            <Upload className="w-5 h-5 text-[#78746C]" />
                            <span className="text-xs font-medium text-[#181715]">
                              Pilih foto dari galeri atau komputer
                            </span>
                            <span className="text-[11px] text-[#78746C]">
                              JPG, PNG, WebP — otomatis dikompres agar ringan
                            </span>
                          </div>
                        )}
                      </label>
                    ) : (
                      <div>
                        <input
                          type="text"
                          value={formValues.imageUrl}
                          onChange={(e) =>
                            setFormValues((prev) => ({
                              ...prev,
                              imageUrl: e.target.value,
                            }))
                          }
                          placeholder="https://... atau /assets/mutiara-beach.jpg"
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCD8CE] rounded-lg focus:outline-none focus:border-[#181715]"
                        />
                      </div>
                    )}

                    {compressionInfo && (
                      <p className="text-xs text-emerald-700 font-mono-tabular">
                        {compressionInfo}
                      </p>
                    )}

                    <div className="aspect-[4/3] w-full rounded-xl overflow-hidden border border-[#E6E3DC] bg-[#EFECE6] flex items-center justify-center">
                      {formValues.imageUrl ? (
                        <ResilientImage
                          src={formValues.imageUrl}
                          alt={formValues.title || 'Pratinjau Karya'}
                          fallbackTitle={formValues.title || 'Pratinjau Foto'}
                        />
                      ) : (
                        <div className="text-center p-6 text-[#9A958B]">
                          <ImagePlus className="w-7 h-7 mx-auto mb-2" strokeWidth={1.5} />
                          <p className="text-xs">Pratinjau foto akan tampil di sini</p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="lg:col-span-7 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <div className="flex justify-between mb-1.5">
                          <label className="text-xs font-semibold text-[#181715]">
                            Judul Karya *
                          </label>
                          <span className="text-[11px] font-mono-tabular text-[#78746C]">
                            {formValues.title.length}/{VALIDATION_LIMITS.TITLE_MAX}
                          </span>
                        </div>
                        <input
                          type="text"
                          required
                          maxLength={VALIDATION_LIMITS.TITLE_MAX}
                          value={formValues.title}
                          onChange={(e) =>
                            setFormValues((prev) => ({
                              ...prev,
                              title: e.target.value,
                            }))
                          }
                          placeholder="Contoh: Senja di Pantai Mutiara"
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCD8CE] rounded-lg focus:outline-none focus:border-[#181715]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#181715] mb-1.5">
                          Kategori *
                        </label>
                        <select
                          value={formValues.category}
                          onChange={(e) =>
                            setFormValues((prev) => ({
                              ...prev,
                              category: e.target.value as WorkCategory,
                            }))
                          }
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCD8CE] rounded-lg focus:outline-none focus:border-[#181715]"
                        >
                          {WORK_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between mb-1.5">
                        <label className="text-xs font-semibold text-[#181715]">
                          Deskripsi Karya *
                        </label>
                        <span className="text-[11px] font-mono-tabular text-[#78746C]">
                          {formValues.description.length}/
                          {VALIDATION_LIMITS.DESCRIPTION_MAX}
                        </span>
                      </div>
                      <textarea
                        required
                        rows={5}
                        maxLength={VALIDATION_LIMITS.DESCRIPTION_MAX}
                        value={formValues.description}
                        onChange={(e) =>
                          setFormValues((prev) => ({
                            ...prev,
                            description: e.target.value,
                          }))
                        }
                        placeholder="Ceritakan konsep, momen pengambilan gambar, atau proses kreatif di balik karya ini..."
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCD8CE] rounded-lg focus:outline-none focus:border-[#181715] leading-relaxed"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#181715] mb-1.5">
                          Lokasi
                        </label>
                        <input
                          type="text"
                          maxLength={VALIDATION_LIMITS.LOCATION_MAX}
                          value={formValues.location}
                          onChange={(e) =>
                            setFormValues((prev) => ({
                              ...prev,
                              location: e.target.value,
                            }))
                          }
                          placeholder="Contoh: Pagatan"
                          className="w-full px-3.5 py-2 text-sm bg-white border border-[#DCD8CE] rounded-lg focus:outline-none focus:border-[#181715]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#181715] mb-1.5">
                          Tahun
                        </label>
                        <input
                          type="text"
                          maxLength={VALIDATION_LIMITS.YEAR_MAX}
                          value={formValues.year}
                          onChange={(e) =>
                            setFormValues((prev) => ({
                              ...prev,
                              year: e.target.value,
                            }))
                          }
                          placeholder="2025"
                          className="w-full px-3.5 py-2 text-sm bg-white border border-[#DCD8CE] rounded-lg focus:outline-none focus:border-[#181715]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#181715] mb-1.5">
                          Urutan Tampil
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={VALIDATION_LIMITS.DISPLAY_ORDER_MAX}
                          value={formValues.displayOrder}
                          onChange={(e) =>
                            setFormValues((prev) => ({
                              ...prev,
                              displayOrder: Number(e.target.value) || 0,
                            }))
                          }
                          className="w-full px-3.5 py-2 text-sm bg-white border border-[#DCD8CE] rounded-lg focus:outline-none focus:border-[#181715]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#181715] mb-1.5">
                        Catatan Teknis / Kamera / Medium (Opsional)
                      </label>
                      <input
                        type="text"
                        maxLength={VALIDATION_LIMITS.CAMERA_META_MAX}
                        value={formValues.cameraMeta}
                        onChange={(e) =>
                          setFormValues((prev) => ({
                            ...prev,
                            cameraMeta: e.target.value,
                          }))
                        }
                        placeholder="Contoh: Natural Light · Adobe Photoshop / 35mm"
                        className="w-full px-3.5 py-2 text-sm bg-white border border-[#DCD8CE] rounded-lg focus:outline-none focus:border-[#181715]"
                      />
                    </div>

                    <div className="pt-2 flex flex-wrap items-center gap-6">
                      <label className="inline-flex items-center gap-2.5 text-sm text-[#181715] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formValues.published}
                          onChange={(e) =>
                            setFormValues((prev) => ({
                              ...prev,
                              published: e.target.checked,
                            }))
                          }
                          className="w-4 h-4 rounded accent-[#181715]"
                        />
                        <span>Publikasikan di galeri utama</span>
                      </label>

                      <label className="inline-flex items-center gap-2.5 text-sm text-[#181715] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formValues.featured}
                          onChange={(e) =>
                            setFormValues((prev) => ({
                              ...prev,
                              featured: e.target.checked,
                            }))
                          }
                          className="w-4 h-4 rounded accent-[#181715]"
                        />
                        <span>Tandai sebagai karya pilihan</span>
                      </label>
                    </div>

                    <div className="pt-4 border-t border-[#ECEAE3] flex items-center justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => setComposerOpen(false)}
                        className="px-4 py-2.5 text-xs font-medium text-[#54514B] bg-[#F2F0EA] rounded-lg hover:bg-[#E7E4DC] transition-colors cursor-pointer"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        disabled={savingWork || compressing}
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium text-white bg-[#181715] rounded-lg hover:bg-[#2C2A25] disabled:opacity-60 transition-colors cursor-pointer"
                      >
                        {savingWork ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Menyimpan...</span>
                          </>
                        ) : (
                          <span>
                            {editingWorkId ? 'Simpan Perubahan' : 'Publikasikan Karya'}
                          </span>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            )}

            {loadingWorks ? (
              <div className="py-12 flex items-center justify-center text-sm text-[#78746C] gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Memuat koleksi karya...</span>
              </div>
            ) : filteredAdminWorks.length === 0 ? (
              adminWorks.length > 0 && (
                <div className="bg-white border border-[#E6E3DC] rounded-2xl p-10 text-center text-sm text-[#78746C]">
                  Tidak ada karya pada filter ini.
                </div>
              )
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredAdminWorks.map((work) => (
                  <div
                    key={work.id}
                    className="bg-white border border-[#E6E3DC] rounded-2xl overflow-hidden flex flex-col"
                  >
                    <div className="aspect-[4/3] w-full bg-[#EFECE6] overflow-hidden">
                      <ResilientImage
                        src={work.imageUrl}
                        alt={work.title}
                        fallbackTitle={work.title}
                      />
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <p className="text-xs text-[#78746C] flex flex-wrap items-center gap-1.5 mb-1.5">
                          <span className="font-mono-tabular">
                            #{work.displayOrder}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{work.category}</span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={
                              work.published
                                ? 'text-emerald-700 font-medium'
                                : 'text-amber-700 font-medium'
                            }
                          >
                            {work.published ? 'Terpublikasi' : 'Draf'}
                          </span>
                        </p>

                        <h3 className="font-display text-xl font-semibold text-[#181715] mb-1.5">
                          {work.title}
                        </h3>
                        <p className="text-xs text-[#54514B] line-clamp-3 leading-relaxed">
                          {work.description}
                        </p>
                      </div>

                      {confirmDeleteId === work.id ? (
                        <div className="pt-3 border-t border-[#ECEAE3] flex items-center justify-between gap-2">
                          <span className="text-xs text-red-700 font-medium">
                            Hapus karya ini?
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2.5 py-1.5 text-xs text-[#54514B] hover:text-[#181715] cursor-pointer"
                            >
                              Batal
                            </button>
                            <button
                              type="button"
                              disabled={deletingId === work.id}
                              onClick={() => handleConfirmDelete(work.id)}
                              className="px-3 py-1.5 text-xs font-medium text-white bg-red-600 rounded-md hover:bg-red-700 disabled:opacity-60 cursor-pointer"
                            >
                              {deletingId === work.id ? 'Menghapus...' : 'Ya, Hapus'}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="pt-3 border-t border-[#ECEAE3] flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              title={
                                work.published
                                  ? 'Sembunyikan ke draf'
                                  : 'Publikasikan'
                              }
                              onClick={() => handleToggleField(work, 'published')}
                              className="p-2 rounded-lg text-[#54514B] hover:text-[#181715] hover:bg-[#F2F0EA] transition-colors cursor-pointer"
                            >
                              {work.published ? (
                                <Eye className="w-4 h-4" />
                              ) : (
                                <EyeOff className="w-4 h-4" />
                              )}
                            </button>
                            <button
                              type="button"
                              title={
                                work.featured
                                  ? 'Lepas karya pilihan'
                                  : 'Jadikan karya pilihan'
                              }
                              onClick={() => handleToggleField(work, 'featured')}
                              className={`p-2 rounded-lg transition-colors cursor-pointer ${
                                work.featured
                                  ? 'text-amber-600 bg-amber-50 hover:bg-amber-100'
                                  : 'text-[#78746C] hover:text-[#181715] hover:bg-[#F2F0EA]'
                              }`}
                            >
                              <Star className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(work)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#181715] bg-[#F2F0EA] rounded-lg hover:bg-[#E7E4DC] transition-colors cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              aria-label={`Hapus ${work.title}`}
                              onClick={() => setConfirmDeleteId(work.id)}
                              className="p-1.5 text-[#78746C] hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Profile & CV Editor */}
        {activeTab === 'profile' && (
          <form
            onSubmit={handleSaveProfile}
            className="mt-8 bg-white border border-[#E6E3DC] rounded-2xl p-6 sm:p-8 space-y-8"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#ECEAE3] pb-5">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#181715]">
                  Profil &amp; Riwayat CV
                </h2>
                <p className="text-xs text-[#78746C] mt-0.5">
                  Perubahan di sini langsung diperbarui pada halaman portofolio publik Anda.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setProfileForm(DEFAULT_PROFILE)}
                className="text-xs text-[#54514B] hover:text-[#181715] underline underline-offset-4 self-start sm:self-auto cursor-pointer"
              >
                Kembalikan ke Data Awal
              </button>
            </div>

            {profileError && (
              <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                {profileError}
              </div>
            )}

            {/* Editable Profile Photo Card */}
            <div className="bg-[#F3EFE7] border border-[#E6E3DC] rounded-xl p-5 flex flex-col sm:flex-row gap-6 items-start sm:items-center">
              <div className="w-24 sm:w-28 aspect-[3/4] rounded-xl overflow-hidden bg-white border border-[#DCD8CE] shrink-0">
                <ResilientImage
                  src={profileForm.avatarUrl}
                  alt={profileForm.displayName}
                  className="w-full h-full object-cover object-top"
                  fallbackTitle={profileForm.displayName}
                />
              </div>

              <div className="flex-1 w-full space-y-3">
                <div>
                  <h3 className="text-sm font-semibold text-[#181715]">
                    Foto Profil Portofolio
                  </h3>
                  <p className="text-xs text-[#78746C] mt-0.5">
                    Anda bisa mengganti foto profil kapan saja dengan mengunggah file baru atau memakai tautan gambar.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#181715] rounded-lg hover:bg-[#2C2A25] transition-colors cursor-pointer">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarFileChange}
                      className="sr-only"
                    />
                    {compressingAvatar ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Memproses...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-3.5 h-3.5" />
                        <span>Ganti Foto Profil</span>
                      </>
                    )}
                  </label>

                  <button
                    type="button"
                    onClick={() =>
                      setProfileForm((p) => ({
                        ...p,
                        avatarUrl: DEFAULT_AVATAR_URL,
                      }))
                    }
                    className="px-3.5 py-2 text-xs font-medium text-[#54514B] bg-white border border-[#DCD8CE] rounded-lg hover:bg-[#EFECE6] transition-colors cursor-pointer"
                  >
                    Pakai Foto Awal
                  </button>
                </div>

                <div>
                  <input
                    type="text"
                    maxLength={VALIDATION_LIMITS.AVATAR_URL_MAX}
                    value={
                      profileForm.avatarUrl.startsWith('data:image/')
                        ? ''
                        : profileForm.avatarUrl
                    }
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, avatarUrl: e.target.value }))
                    }
                    placeholder={
                      profileForm.avatarUrl.startsWith('data:image/')
                        ? 'Foto profil baru sudah dipilih dari perangkat Anda'
                        : 'Atau tempel URL foto profil...'
                    }
                    className="w-full px-3 py-2 text-xs bg-white border border-[#DCD8CE] rounded-lg focus:outline-none focus:border-[#181715]"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-semibold text-[#181715] mb-1.5">
                  Nama Lengkap *
                </label>
                <input
                  type="text"
                  required
                  maxLength={VALIDATION_LIMITS.DISPLAY_NAME_MAX}
                  value={profileForm.displayName}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, displayName: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-[#DCD8CE] rounded-lg focus:outline-none focus:border-[#181715]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#181715] mb-1.5">
                  Lokasi
                </label>
                <input
                  type="text"
                  maxLength={VALIDATION_LIMITS.LOCATION_MAX}
                  value={profileForm.location}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, location: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-[#DCD8CE] rounded-lg focus:outline-none focus:border-[#181715]"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-[#181715] mb-1.5">
                  Judul Utama (Tagline Hero) *
                </label>
                <input
                  type="text"
                  required
                  maxLength={VALIDATION_LIMITS.TAGLINE_MAX}
                  value={profileForm.tagline}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, tagline: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-[#DCD8CE] rounded-lg focus:outline-none focus:border-[#181715]"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-[#181715] mb-1.5">
                  Biografi Singkat *
                </label>
                <textarea
                  required
                  rows={4}
                  maxLength={VALIDATION_LIMITS.BIO_MAX}
                  value={profileForm.bio}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, bio: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-[#DCD8CE] rounded-lg focus:outline-none focus:border-[#181715]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#181715] mb-1.5">
                  Email Kontak
                </label>
                <input
                  type="email"
                  maxLength={VALIDATION_LIMITS.EMAIL_MAX}
                  value={profileForm.email}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, email: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-[#DCD8CE] rounded-lg focus:outline-none focus:border-[#181715]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#181715] mb-1.5">
                  Instagram
                </label>
                <input
                  type="text"
                  maxLength={VALIDATION_LIMITS.INSTAGRAM_MAX}
                  value={profileForm.instagram}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, instagram: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-[#DCD8CE] rounded-lg focus:outline-none focus:border-[#181715]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4 border-t border-[#ECEAE3]">
              {(
                [
                  { key: 'education', label: 'Riwayat Pendidikan' },
                  { key: 'experience', label: 'Pengalaman Organisasi' },
                  { key: 'skills', label: 'Keahlian' },
                  { key: 'hobbies', label: 'Hobi' },
                ] as const
              ).map(({ key, label }) => (
                <div key={key} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-[#181715]">
                      {label}
                    </label>
                    {profileForm[key].length < VALIDATION_LIMITS.LIST_MAX_ITEMS && (
                      <button
                        type="button"
                        onClick={() => addListItem(key)}
                        className="text-xs font-medium text-[#181715] hover:underline cursor-pointer"
                      >
                        + Tambah Baris
                      </button>
                    )}
                  </div>
                  <div className="space-y-2">
                    {profileForm[key].map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <input
                          type="text"
                          maxLength={VALIDATION_LIMITS.LIST_ITEM_MAX_CHARS}
                          value={item}
                          onChange={(e) => updateListField(key, idx, e.target.value)}
                          className="flex-1 px-3 py-2 text-sm border border-[#DCD8CE] rounded-lg focus:outline-none focus:border-[#181715]"
                        />
                        <button
                          type="button"
                          aria-label={`Hapus baris ${idx + 1}`}
                          onClick={() => removeListItem(key, idx)}
                          className="p-2 text-[#9A958B] hover:text-red-600 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-6 border-t border-[#ECEAE3] flex justify-end">
              <button
                type="submit"
                disabled={savingProfile}
                className="inline-flex items-center gap-2 px-6 py-2.5 text-xs font-medium text-white bg-[#181715] rounded-lg hover:bg-[#2C2A25] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {savingProfile ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Menyimpan Profil...</span>
                  </>
                ) : (
                  <span>Simpan Perubahan Profil</span>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
