import type { Timestamp } from 'firebase/firestore';

export type WorkCategory =
  | 'Fotografi'
  | 'Pamflet'
  | 'Desain Grafis'
  | 'Seni Visual';

export const WORK_CATEGORIES: WorkCategory[] = [
  'Fotografi',
  'Pamflet',
  'Desain Grafis',
  'Seni Visual',
];

export const VALIDATION_LIMITS = {
  TITLE_MIN: 1,
  TITLE_MAX: 120,
  DESCRIPTION_MIN: 1,
  DESCRIPTION_MAX: 2000,
  CATEGORY_MAX: 40,
  IMAGE_URL_MIN: 1,
  IMAGE_URL_MAX: 700000,
  LOCATION_MAX: 120,
  YEAR_MAX: 20,
  CAMERA_META_MAX: 120,
  DISPLAY_ORDER_MIN: 0,
  DISPLAY_ORDER_MAX: 10000,
  DISPLAY_NAME_MAX: 100,
  AVATAR_URL_MAX: 700000,
  TAGLINE_MAX: 240,
  BIO_MAX: 2000,
  EMAIL_MAX: 150,
  INSTAGRAM_MAX: 120,
  LIST_MAX_ITEMS: 10,
  LIST_ITEM_MAX_CHARS: 200,
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
} as const;

export interface PortfolioWork {
  id: string;
  title: string;
  description: string;
  category: WorkCategory;
  imageUrl: string;
  location: string;
  year: string;
  cameraMeta: string;
  featured: boolean;
  published: boolean;
  displayOrder: number;
  authorUid: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
  isFallback?: boolean;
}

export interface PortfolioProfile {
  displayName: string;
  avatarUrl: string;
  tagline: string;
  bio: string;
  location: string;
  email: string;
  instagram: string;
  education: string[];
  experience: string[];
  skills: string[];
  hobbies: string[];
  updatedBy?: string;
  updatedAt?: Timestamp | null;
}

export interface WorkFormValues {
  title: string;
  description: string;
  category: WorkCategory;
  imageUrl: string;
  location: string;
  year: string;
  cameraMeta: string;
  featured: boolean;
  published: boolean;
  displayOrder: number;
}
