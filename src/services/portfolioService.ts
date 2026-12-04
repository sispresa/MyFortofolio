import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { INITIAL_WORKS, DEFAULT_PROFILE } from '../data/defaultPortfolio';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  VALIDATION_LIMITS,
  WORK_CATEGORIES,
  type PortfolioProfile,
  type PortfolioWork,
  type WorkFormValues,
} from '../types';

const WORKS_COLLECTION = 'works';
const PROFILE_COLLECTION = 'profile';
const MAIN_PROFILE_ID = 'main';

export function generateWorkId(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  const randomSuffix = Math.random().toString(36).slice(2, 8);
  const candidate = slug ? `${slug}-${randomSuffix}` : `karya-${randomSuffix}`;
  return candidate.slice(0, 120);
}

export function validateWorkForm(values: WorkFormValues): string | null {
  const title = values.title.trim();
  const description = values.description.trim();
  const imageUrl = values.imageUrl.trim();
  const location = values.location.trim();
  const year = values.year.trim();
  const cameraMeta = values.cameraMeta.trim();

  if (title.length < VALIDATION_LIMITS.TITLE_MIN || title.length > VALIDATION_LIMITS.TITLE_MAX) {
    return `Judul karya harus antara ${VALIDATION_LIMITS.TITLE_MIN} hingga ${VALIDATION_LIMITS.TITLE_MAX} karakter.`;
  }
  if (
    description.length < VALIDATION_LIMITS.DESCRIPTION_MIN ||
    description.length > VALIDATION_LIMITS.DESCRIPTION_MAX
  ) {
    return `Deskripsi karya harus antara ${VALIDATION_LIMITS.DESCRIPTION_MIN} hingga ${VALIDATION_LIMITS.DESCRIPTION_MAX} karakter.`;
  }
  if (!WORK_CATEGORIES.includes(values.category)) {
    return 'Kategori karya tidak valid.';
  }
  if (
    imageUrl.length < VALIDATION_LIMITS.IMAGE_URL_MIN ||
    imageUrl.length > VALIDATION_LIMITS.IMAGE_URL_MAX
  ) {
    return 'Foto karya wajib diisi dan ukurannya tidak boleh melebihi batas penyimpanan.';
  }
  if (location.length > VALIDATION_LIMITS.LOCATION_MAX) {
    return `Lokasi maksimal ${VALIDATION_LIMITS.LOCATION_MAX} karakter.`;
  }
  if (year.length > VALIDATION_LIMITS.YEAR_MAX) {
    return `Tahun maksimal ${VALIDATION_LIMITS.YEAR_MAX} karakter.`;
  }
  if (cameraMeta.length > VALIDATION_LIMITS.CAMERA_META_MAX) {
    return `Catatan kamera/media maksimal ${VALIDATION_LIMITS.CAMERA_META_MAX} karakter.`;
  }
  if (
    !Number.isInteger(values.displayOrder) ||
    values.displayOrder < VALIDATION_LIMITS.DISPLAY_ORDER_MIN ||
    values.displayOrder > VALIDATION_LIMITS.DISPLAY_ORDER_MAX
  ) {
    return `Urutan tampil harus berupa bilangan bulat antara 0 hingga ${VALIDATION_LIMITS.DISPLAY_ORDER_MAX}.`;
  }
  return null;
}

function sortWorks(items: PortfolioWork[]): PortfolioWork[] {
  return [...items].sort((a, b) => {
    if (a.displayOrder !== b.displayOrder) {
      return a.displayOrder - b.displayOrder;
    }
    const aTime = a.createdAt?.toMillis?.() ?? 0;
    const bTime = b.createdAt?.toMillis?.() ?? 0;
    return bTime - aTime;
  });
}

export function subscribePublishedWorks(
  onData: (works: PortfolioWork[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, WORKS_COLLECTION), where('published', '==', true));
  return onSnapshot(
    q,
    (snapshot) => {
      const works: PortfolioWork[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          title: String(data.title ?? ''),
          description: String(data.description ?? ''),
          category: (WORK_CATEGORIES.includes(data.category)
            ? data.category
            : 'Fotografi') as PortfolioWork['category'],
          imageUrl: String(data.imageUrl ?? ''),
          location: String(data.location ?? ''),
          year: String(data.year ?? ''),
          cameraMeta: String(data.cameraMeta ?? ''),
          featured: Boolean(data.featured),
          published: Boolean(data.published),
          displayOrder: Number(data.displayOrder ?? 0),
          authorUid: String(data.authorUid ?? ''),
          createdAt: data.createdAt ?? null,
          updatedAt: data.updatedAt ?? null,
        };
      });
      onData(sortWorks(works));
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, WORKS_COLLECTION);
      }
    }
  );
}

export function subscribeAllWorksForAdmin(
  onData: (works: PortfolioWork[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const colRef = collection(db, WORKS_COLLECTION);
  return onSnapshot(
    colRef,
    (snapshot) => {
      const works: PortfolioWork[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          title: String(data.title ?? ''),
          description: String(data.description ?? ''),
          category: (WORK_CATEGORIES.includes(data.category)
            ? data.category
            : 'Fotografi') as PortfolioWork['category'],
          imageUrl: String(data.imageUrl ?? ''),
          location: String(data.location ?? ''),
          year: String(data.year ?? ''),
          cameraMeta: String(data.cameraMeta ?? ''),
          featured: Boolean(data.featured),
          published: Boolean(data.published),
          displayOrder: Number(data.displayOrder ?? 0),
          authorUid: String(data.authorUid ?? ''),
          createdAt: data.createdAt ?? null,
          updatedAt: data.updatedAt ?? null,
        };
      });
      onData(sortWorks(works));
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, WORKS_COLLECTION);
      }
    }
  );
}

export function subscribeProfile(
  onData: (profile: PortfolioProfile | null) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const profileRef = doc(db, PROFILE_COLLECTION, MAIN_PROFILE_ID);
  return onSnapshot(
    profileRef,
    (snapshot) => {
      if (!snapshot.exists()) {
        onData(null);
        return;
      }
      const data = snapshot.data();
      const rawAvatar = typeof data.avatarUrl === 'string' ? data.avatarUrl.trim() : '';
      onData({
        displayName: String(data.displayName ?? DEFAULT_PROFILE.displayName),
        avatarUrl: rawAvatar.length > 0 ? rawAvatar : DEFAULT_PROFILE.avatarUrl,
        tagline: String(data.tagline ?? DEFAULT_PROFILE.tagline),
        bio: String(data.bio ?? DEFAULT_PROFILE.bio),
        location: String(data.location ?? DEFAULT_PROFILE.location),
        email: String(data.email ?? DEFAULT_PROFILE.email),
        instagram: String(data.instagram ?? DEFAULT_PROFILE.instagram),
        education: Array.isArray(data.education)
          ? data.education.map(String).slice(0, VALIDATION_LIMITS.LIST_MAX_ITEMS)
          : DEFAULT_PROFILE.education,
        experience: Array.isArray(data.experience)
          ? data.experience.map(String).slice(0, VALIDATION_LIMITS.LIST_MAX_ITEMS)
          : DEFAULT_PROFILE.experience,
        skills: Array.isArray(data.skills)
          ? data.skills.map(String).slice(0, VALIDATION_LIMITS.LIST_MAX_ITEMS)
          : DEFAULT_PROFILE.skills,
        hobbies: Array.isArray(data.hobbies)
          ? data.hobbies.map(String).slice(0, VALIDATION_LIMITS.LIST_MAX_ITEMS)
          : DEFAULT_PROFILE.hobbies,
        updatedBy: String(data.updatedBy ?? ''),
        updatedAt: data.updatedAt ?? null,
      });
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(
          error,
          OperationType.GET,
          `${PROFILE_COLLECTION}/${MAIN_PROFILE_ID}`
        );
      }
    }
  );
}

export async function createWork(
  values: WorkFormValues,
  authorUid: string
): Promise<string> {
  const validationError = validateWorkForm(values);
  if (validationError) {
    throw new Error(validationError);
  }
  if (!VALIDATION_LIMITS.ID_PATTERN.test(authorUid)) {
    throw new Error('Identitas akun admin tidak valid.');
  }

  const workId = generateWorkId(values.title);
  const path = `${WORKS_COLLECTION}/${workId}`;

  try {
    await setDoc(doc(db, WORKS_COLLECTION, workId), {
      title: values.title.trim().slice(0, VALIDATION_LIMITS.TITLE_MAX),
      description: values.description.trim().slice(0, VALIDATION_LIMITS.DESCRIPTION_MAX),
      category: values.category,
      imageUrl: values.imageUrl.trim().slice(0, VALIDATION_LIMITS.IMAGE_URL_MAX),
      location: values.location.trim().slice(0, VALIDATION_LIMITS.LOCATION_MAX),
      year: values.year.trim().slice(0, VALIDATION_LIMITS.YEAR_MAX),
      cameraMeta: values.cameraMeta.trim().slice(0, VALIDATION_LIMITS.CAMERA_META_MAX),
      featured: Boolean(values.featured),
      published: Boolean(values.published),
      displayOrder: Math.max(
        VALIDATION_LIMITS.DISPLAY_ORDER_MIN,
        Math.min(VALIDATION_LIMITS.DISPLAY_ORDER_MAX, Math.round(values.displayOrder))
      ),
      authorUid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return workId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateWork(
  workId: string,
  values: WorkFormValues
): Promise<void> {
  const validationError = validateWorkForm(values);
  if (validationError) {
    throw new Error(validationError);
  }
  if (!VALIDATION_LIMITS.ID_PATTERN.test(workId)) {
    throw new Error('ID karya tidak valid.');
  }

  const path = `${WORKS_COLLECTION}/${workId}`;
  try {
    await updateDoc(doc(db, WORKS_COLLECTION, workId), {
      title: values.title.trim().slice(0, VALIDATION_LIMITS.TITLE_MAX),
      description: values.description.trim().slice(0, VALIDATION_LIMITS.DESCRIPTION_MAX),
      category: values.category,
      imageUrl: values.imageUrl.trim().slice(0, VALIDATION_LIMITS.IMAGE_URL_MAX),
      location: values.location.trim().slice(0, VALIDATION_LIMITS.LOCATION_MAX),
      year: values.year.trim().slice(0, VALIDATION_LIMITS.YEAR_MAX),
      cameraMeta: values.cameraMeta.trim().slice(0, VALIDATION_LIMITS.CAMERA_META_MAX),
      featured: Boolean(values.featured),
      published: Boolean(values.published),
      displayOrder: Math.max(
        VALIDATION_LIMITS.DISPLAY_ORDER_MIN,
        Math.min(VALIDATION_LIMITS.DISPLAY_ORDER_MAX, Math.round(values.displayOrder))
      ),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleWorkField(
  workId: string,
  field: 'published' | 'featured',
  value: boolean
): Promise<void> {
  const path = `${WORKS_COLLECTION}/${workId}`;
  try {
    await updateDoc(doc(db, WORKS_COLLECTION, workId), {
      [field]: Boolean(value),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteWork(workId: string): Promise<void> {
  const path = `${WORKS_COLLECTION}/${workId}`;
  try {
    await deleteDoc(doc(db, WORKS_COLLECTION, workId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

function sanitizeStringList(items: string[]): string[] {
  return items
    .map((item) => item.trim().slice(0, VALIDATION_LIMITS.LIST_ITEM_MAX_CHARS))
    .filter((item) => item.length > 0)
    .slice(0, VALIDATION_LIMITS.LIST_MAX_ITEMS);
}

export async function saveProfile(
  profile: PortfolioProfile,
  updatedBy: string
): Promise<void> {
  const displayName = profile.displayName.trim().slice(0, VALIDATION_LIMITS.DISPLAY_NAME_MAX);
  const tagline = profile.tagline.trim().slice(0, VALIDATION_LIMITS.TAGLINE_MAX);
  const bio = profile.bio.trim().slice(0, VALIDATION_LIMITS.BIO_MAX);

  if (!displayName || !tagline || !bio) {
    throw new Error('Nama, judul utama, dan bio singkat tidak boleh kosong.');
  }

  const path = `${PROFILE_COLLECTION}/${MAIN_PROFILE_ID}`;
  try {
    await setDoc(doc(db, PROFILE_COLLECTION, MAIN_PROFILE_ID), {
      displayName,
      avatarUrl: (profile.avatarUrl || DEFAULT_PROFILE.avatarUrl)
        .trim()
        .slice(0, VALIDATION_LIMITS.AVATAR_URL_MAX),
      tagline,
      bio,
      location: profile.location.trim().slice(0, VALIDATION_LIMITS.LOCATION_MAX),
      email: profile.email.trim().slice(0, VALIDATION_LIMITS.EMAIL_MAX),
      instagram: profile.instagram.trim().slice(0, VALIDATION_LIMITS.INSTAGRAM_MAX),
      education: sanitizeStringList(profile.education),
      experience: sanitizeStringList(profile.experience),
      skills: sanitizeStringList(profile.skills),
      hobbies: sanitizeStringList(profile.hobbies),
      updatedBy,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function seedInitialPortfolio(authorUid: string): Promise<void> {
  for (const work of INITIAL_WORKS) {
    const path = `${WORKS_COLLECTION}/${work.id}`;
    try {
      await setDoc(doc(db, WORKS_COLLECTION, work.id), {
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
        authorUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }

  await saveProfile(DEFAULT_PROFILE, authorUid);
}

export async function checkProfileExists(): Promise<boolean> {
  const path = `${PROFILE_COLLECTION}/${MAIN_PROFILE_ID}`;
  try {
    const snap = await getDoc(doc(db, PROFILE_COLLECTION, MAIN_PROFILE_ID));
    return snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}
