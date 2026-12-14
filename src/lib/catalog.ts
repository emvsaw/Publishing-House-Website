import type { CollectionEntry } from 'astro:content';

type Author = CollectionEntry<'authors'>['data'];
type Book = CollectionEntry<'books'>;
export type FreeBook = NonNullable<Author['freeBook']>;

const norm = (s: string) => s.trim().toLowerCase();

/** Every reader magnet a pen offers, main one first. */
export function allFreeBooks(author: Author | undefined): FreeBook[] {
  if (!author) return [];
  return [author.freeBook, ...(author.moreFreeBooks ?? [])].filter((f): f is FreeBook => Boolean(f));
}

/** The free book matching this title, if the title is one of the pen's reader magnets. */
export function findFreeBook(author: Author | undefined, title: string): FreeBook | undefined {
  return allFreeBooks(author).find(f => norm(f.title) === norm(title));
}

/** Position within its series (0 = prequel), falling back to readingOrder. */
export function seriesPosition(book: Book): number {
  return book.data.seriesOrder ?? book.data.readingOrder;
}

/** "Book 2 of The Bexley Backlot Mysteries", "Prequel to …", or undefined. */
export function seriesLabel(book: Book): string | undefined {
  const { series } = book.data;
  if (!series) return undefined;
  const pos = seriesPosition(book);
  return pos === 0 ? `Prequel to ${series}` : `Book ${pos} of ${series}`;
}

/** Short form for carousel eyebrows: "The Bexley Backlot Mysteries · Book 1". */
export function seriesEyebrow(book: Book): string | undefined {
  const { series } = book.data;
  if (!series) return undefined;
  const pos = seriesPosition(book);
  return `${series} · ${pos === 0 ? 'Prequel' : `Book ${pos}`}`;
}

/**
 * Sort a pen's books: series in the order the author lists them, then by
 * position within the series. Books outside any listed series come last.
 */
export function sortBySeries(author: Author | undefined, books: Book[]): Book[] {
  const order = (author?.series ?? []).map(s => s.name);
  const rank = (b: Book) => {
    const i = b.data.series ? order.indexOf(b.data.series) : -1;
    return i === -1 ? order.length : i;
  };
  return [...books].sort((a, b) => rank(a) - rank(b) || seriesPosition(a) - seriesPosition(b));
}

/** URL-safe id for a free book's section on its pen's free page. */
export function freeBookAnchor(title: string): string {
  return norm(title).replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

/** Link to a free book's landing page (with an anchor when the page lists several). */
export function freePageUrl(author: Author, title: string): string {
  const base = `/free/${author.slug}/`;
  return allFreeBooks(author).length > 1 ? `${base}#${freeBookAnchor(title)}` : base;
}
