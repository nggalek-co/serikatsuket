import { getAllTermsForEntries, type ContentEntry, type ImageValue, type TaxonomyTerm } from 'emdash';

export type PlaceholderVariant = 'field' | 'coast' | 'ink' | 'cinema' | 'zine' | 'archive';

const VARIANTS: readonly string[] = ['field', 'coast', 'ink', 'cinema', 'zine', 'archive'];

/** Normalizes the `varian_placeholder` field to a known PlaceholderImage variant. */
export function placeholderVariant(value: unknown, fallback: PlaceholderVariant = 'field'): PlaceholderVariant {
  return typeof value === 'string' && VARIANTS.includes(value) ? (value as PlaceholderVariant) : fallback;
}

/** Label of the first term assigned to an entry in the given taxonomy. */
export function termLabel(terms: unknown, taxonomy: string): string | undefined {
  if (!terms || typeof terms !== 'object') return undefined;
  const list = (terms as Record<string, TaxonomyTerm[] | undefined>)[taxonomy];
  return list?.[0]?.label;
}

/**
 * Hydrates `data.terms` on entries returned through reference pages, which do
 * not carry taxonomy terms (unlike getEmDashCollection/getEmDashEntry results).
 */
export async function hydrateTerms<
  T extends ContentEntry<{ id?: string; terms?: Record<string, TaxonomyTerm[]> }>,
>(collection: string, entries: T[]): Promise<T[]> {
  const missing = entries.filter((entry) => entry.data.terms == null && entry.data.id);
  if (missing.length === 0) return entries;
  const byEntry = await getAllTermsForEntries(
    collection,
    missing.map((entry) => entry.data.id as string),
  );
  for (const entry of missing) {
    entry.data.terms = byEntry.get(entry.data.id as string) ?? {};
  }
  return entries;
}

export interface EditorialCardItem {
  title: string;
  excerpt?: string;
  meta?: string;
  image: ImageValue | null;
  placeholderLabel: string;
  variant: PlaceholderVariant;
}

export interface GiatCardItem {
  title: string;
  tag?: string;
  image: ImageValue | null;
  alt?: string;
  placeholderLabel: string;
  variant: PlaceholderVariant;
}
