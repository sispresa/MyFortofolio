import type { PortfolioProfile, PortfolioWork } from '../types';

export const DEFAULT_AVATAR_URL = './assets/aistudio/IMG-20261204-WA0003_34d86e0c.jpg';

export const DEFAULT_PROFILE: PortfolioProfile = {
  displayName: 'M. Jesri Khirul',
  avatarUrl: DEFAULT_AVATAR_URL,
  tagline: 'Menangkap Cahaya Pesisir & Cerita Visual.',
  bio: 'Pelajar dan kreator visual asal Pagatan, Kusan Hilir, dengan fokus pada fotografi lanskap pesisir, desain pamflet, dan desain grafis. Setiap bingkai fotografi dan tata letak visual dirancang untuk menyampaikan pesan dengan nyaman, rapi, dan berkarakter.',
  location: 'Pagatan, Kusan Hilir — Kalimantan Selatan',
  email: 'mjesrikhirul@gmail.com',
  instagram: '@jesrikhirul',
  education: [
    'SDN 1 Batuah (Pagatan)',
    'SMP Negeri 2 Kusan Hilir',
    'SMA Negeri 1 Kusan Hilir',
  ],
  experience: [
    'Anggota OSIS SMA Negeri 1 Kusan Hilir (Periode 2023 – 2024)',
    'Koordinator Seksi Bidang Politik OSIS SMA Negeri 1 Kusan Hilir (Periode 2024 – 2025)',
  ],
  skills: ['Fotografi', 'Desain Pamflet', 'Desain Grafis'],
  hobbies: ['Futsal', 'Sepak Bola'],
};

export const INITIAL_WORKS: PortfolioWork[] = [
  {
    id: 'mutiara-beach',
    title: 'Mutiara Beach',
    description:
      'Siluet di tepi garis ombak Pantai Mutiara saat matahari perlahan tenggelam di cakrawala. Permainan kontras cahaya keemasan senja dan birunya arus laut menciptakan suasana kontemplatif yang tenang dan puitis.',
    category: 'Fotografi',
    imageUrl: './assets/mutiara-beach.jpg',
    location: 'Pantai Mutiara, Pagatan',
    year: '2025',
    cameraMeta: 'Natural Golden Hour · Komposisi Siluet',
    featured: true,
    published: true,
    displayOrder: 1,
    authorUid: 'seed',
    isFallback: true,
  },
  {
    id: 'pantai-mercusuar-pagatan',
    title: 'Pantai Mercusuar Pagatan',
    description:
      'Langit mendung dramatis yang memayungi perairan tenang di Pantai Mercusuar Pagatan. Lapisan awan gelap berpadu dengan pantulan cahaya biru di permukaan pasir basah dan siluet pegunungan di kejauhan.',
    category: 'Fotografi',
    imageUrl: './assets/pantai-mercusuar-pagatan.jpg',
    location: 'Pantai Mercusuar, Pagatan',
    year: '2025',
    cameraMeta: 'Wide Coastal Frame · Moody Sky',
    featured: true,
    published: true,
    displayOrder: 2,
    authorUid: 'seed',
    isFallback: true,
  },
];
