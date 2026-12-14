import { getCollection } from 'astro:content';
import { allFreeBooks, freePageUrl, seriesLabel } from '../lib/catalog';

const siteUrl = 'https://redwoodbaypress.com';

export async function GET() {
  const [authors, books] = await Promise.all([
    getCollection('authors'),
    getCollection('books'),
  ]);
  const authorMap = new Map(authors.map((author) => [author.data.slug, author.data]));
  const lines = [
    '# Redwood Bay Press — Full Catalogue',
    '',
    'Redwood Bay Press is a fiction publisher featuring dark mafia romance, historical mystery, and cozy mystery.',
    '',
    '## Authors',
    ...authors.flatMap((author) => [
      `### ${author.data.name}`,
      `URL: ${siteUrl}/authors/${author.data.slug}/`,
      `Genres: ${author.data.genres.join(', ')}`,
      `Bio: ${author.data.bio}`,
      ...(author.data.series ?? []).map((s) => `Series: ${s.name} — ${s.setting}. ${s.description}`),
      ...allFreeBooks(author.data).map((f) => `Free book: ${f.title}${f.series ? ` (prequel to ${f.series})` : ''} — ${siteUrl}${freePageUrl(author.data, f.title)}`),
      '',
    ]),
    '## Books',
    ...books.flatMap((book) => {
      const author = authorMap.get(book.data.authorSlug);
      return [
        `### ${book.data.title}`,
        `URL: ${siteUrl}/books/${book.id}/`,
        `Author: ${author?.name ?? book.data.authorSlug}`,
        `Genre: ${book.data.genre}`,
        seriesLabel(book) ? `Series: ${seriesLabel(book)}` : `Reading order: ${book.data.readingOrder}`,
        `Description: ${book.data.blurb}`,
        book.data.buyLinks?.amazon ? `Purchase link: ${book.data.buyLinks.amazon}` : 'Status: Coming soon',
        '',
      ];
    }),
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
