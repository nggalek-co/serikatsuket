import type { ImageMetadata } from 'astro';
import assetRupa from '../assets/asset-web-ssa-2.webp';
import assetSinema from '../assets/asset-web-ssa-3.webp';
import assetZine from '../assets/asset-web-ssa-4.webp';
import assetSimakBelukar from '../assets/asset-web-ssa-5.webp';
import assetNgraseni from '../assets/asset-web-ssa-6.webp';
import assetMangsaMangsi from '../assets/asset-web-ssa-7.webp';

export type PlaceholderVariant = 'field' | 'coast' | 'ink' | 'cinema' | 'zine' | 'archive';

export interface PraktikItem {
  title: string;
  description: string;
  image: ImageMetadata;
  alt: string;
  reverse?: boolean;
}

export interface GiatItem {
  title: string;
  tag: string;
  image?: ImageMetadata;
  alt?: string;
  placeholderLabel: string;
  variant: PlaceholderVariant;
}

export interface EditorialCardItem {
  title: string;
  excerpt: string;
  meta?: string;
  placeholderLabel: string;
  variant: PlaceholderVariant;
}

export const praktikItems: PraktikItem[] = [
  {
    title: 'RUPA',
    description:
      'Eksplorasi seni rupa, gambar, dan instalasi yang merespons ruang, ekologi, serta ingatan kolektif masyarakat Trenggalek.',
    image: assetRupa,
    alt: 'Tiga karya gambar berbingkai dari praktik seni rupa Serikat Suket Angrembuyung',
    reverse: false,
  },
  {
    title: 'SINEMA',
    description:
      'Produksi film dokumenter dan sinema independen yang merekam keseharian pesisir, agraria, dan pengetahuan lokal.',
    image: assetSinema,
    alt: 'Proses pengambilan gambar wawancara dokumenter di pelabuhan nelayan Trenggalek',
    reverse: true,
  },
  {
    title: 'ZINE & TERBITAN LAINNYA',
    description:
      'Penerbitan zine, risalah tahunan, dan arsip cetak sebagai medium dokumentasi gagasan serta peristiwa seni.',
    image: assetZine,
    alt: 'Zine Serikat Suket Mrajak Semi 2023 rekap tahunan arsip dan dokumentasi',
    reverse: false,
  },
];

export const giatItems: GiatItem[] = [
  {
    title: 'Simak Belukar',
    tag: 'Pemutaran & Diskusi',
    image: assetSimakBelukar,
    alt: 'Pemutaran film dan diskusi malam hari dalam kegiatan Simak Belukar',
    placeholderLabel: 'Placeholder · Simak Belukar',
    variant: 'cinema',
  },
  {
    title: 'Mangsa Mangsi',
    tag: 'Pameran & Lokakarya',
    image: assetMangsaMangsi,
    alt: 'Pameran gambar tinta berbingkai di ruang terbuka pada Mangsa Mangsi',
    placeholderLabel: 'Placeholder · Mangsa Mangsi',
    variant: 'ink',
  },
  {
    title: 'Suran',
    tag: 'Ritual & Dokumentasi',
    placeholderLabel: 'Placeholder · Suran',
    variant: 'field',
  },
  {
    title: 'Ngraseni',
    tag: 'Wawancara & Arsip',
    image: assetNgraseni,
    alt: 'Dokumentasi wawancara narasumber seni dan budaya lokal dalam program Ngraseni',
    placeholderLabel: 'Placeholder · Ngraseni',
    variant: 'archive',
  },
  {
    title: 'Malam Alam',
    tag: 'Pertunjukan Ekologi',
    placeholderLabel: 'Placeholder · Malam Alam',
    variant: 'coast',
  },
  {
    title: 'FJTT',
    tag: 'Festival & Jejaring',
    placeholderLabel: 'Placeholder · FJTT',
    variant: 'zine',
  },
];

const placeholderExcerpt =
  'Serikat Suket adalah kolektif seni multi disiplin yang berdiri pada 25 Agustus 2016 dan berbasis di Trenggalek.';

export const risalahItems: EditorialCardItem[] = Array.from({ length: 8 }, (_, index) => ({
  title: 'Simak Belukar',
  excerpt: placeholderExcerpt,
  meta: `Risalah #0${index + 1}`,
  placeholderLabel: `Placeholder · Risalah ${index + 1}`,
  variant: index % 2 === 0 ? 'archive' : 'field',
}));

export const mulokItems: EditorialCardItem[] = [
  {
    title: 'Simak Belukar',
    excerpt: placeholderExcerpt,
    meta: 'Pengetahuan Lokal',
    placeholderLabel: 'Placeholder · Mulok 01',
    variant: 'field',
  },
  {
    title: 'Simak Belukar',
    excerpt: placeholderExcerpt,
    meta: 'Situs Sejarah',
    placeholderLabel: 'Placeholder · Mulok 02',
    variant: 'coast',
  },
  {
    title: 'Simak Belukar',
    excerpt: placeholderExcerpt,
    meta: 'Arsip Budaya',
    placeholderLabel: 'Placeholder · Mulok 03',
    variant: 'archive',
  },
];

export const lapakItems: EditorialCardItem[] = [
  {
    title: 'Simak Belukar',
    excerpt: placeholderExcerpt,
    meta: 'Zine & Cetak',
    placeholderLabel: 'Placeholder · Lapak 01',
    variant: 'zine',
  },
  {
    title: 'Simak Belukar',
    excerpt: placeholderExcerpt,
    meta: 'Karya Rupa',
    placeholderLabel: 'Placeholder · Lapak 02',
    variant: 'ink',
  },
  {
    title: 'Simak Belukar',
    excerpt: placeholderExcerpt,
    meta: 'Merchandise',
    placeholderLabel: 'Placeholder · Lapak 03',
    variant: 'field',
  },
];
