import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const freeBookSchema = z.object({
  title: z.string(),
  cover: z.string(),
  blurb: z.string(),
  link: z.string(),
  // Optional longer-form copy for the dedicated /free/[slug]/ landing page.
  // `blurb` above stays short for compact previews (opt-in bar, cards).
  fullBlurb: z.array(z.string()).optional(),
  bullets: z.array(z.string()).optional(),
  // Name of the series this free book belongs to (matches a book's `series`).
  series: z.string().optional(),
});

const authors = defineCollection({
  loader: glob({ pattern: '**/*.md', base: 'src/content/authors' }),
  schema: z.object({
    name: z.string(),
    slug: z.string(),
    bio: z.string(),
    photo: z.string(),
    genres: z.array(z.string()),
    socialLinks: z.object({
      instagram: z.string().optional(),
      tiktok: z.string().optional(),
      facebook: z.string().optional(),
      website: z.string().optional(),
      goodreads: z.string().optional(),
      amazon: z.string().optional(),
    }).optional(),
    newsletterFormId: z.string().optional(),
    newsletterFormAction: z.string().optional(),
    newsletterEmbedId: z.string().optional(),
    // The pen's main reader magnet: shown in the opt-in bar and on /free/[slug]/.
    freeBook: freeBookSchema.optional(),
    // Further reader magnets (e.g. one prequel per series). When present,
    // /free/[slug]/ becomes a "pick your free prequel" page listing them all.
    moreFreeBooks: z.array(freeBookSchema).optional(),
    // Series, in the order the author page should present them.
    series: z.array(z.object({
      name: z.string(),
      // Anchor id for the series shelf on the author page.
      slug: z.string(),
      hook: z.string(),
      setting: z.string(),
      romance: z.string().optional(),
      description: z.string(),
    })).optional(),
    theme: z.string().optional(),
    comingSoon: z.object({
      title: z.string(),
      cover: z.string(),
      blurb: z.string(),
      preorderLink: z.string().optional(),
    }).optional(),
  }),
});

const books = defineCollection({
  loader: glob({ pattern: '**/*.md', base: 'src/content/books' }),
  schema: z.object({
    title: z.string(),
    authorSlug: z.string(),
    genre: z.string(),
    cover: z.string(),
    blurb: z.string(),
    tagline: z.string().optional(),
    readingOrder: z.number(),
    // Series name and position within it (0 = prequel). Books without a series
    // fall back to readingOrder alone.
    series: z.string().optional(),
    seriesOrder: z.number().optional(),
    buyLinks: z.object({
      amazon: z.string().optional(),
      barnesAndNoble: z.string().optional(),
      kobo: z.string().optional(),
      apple: z.string().optional(),
    }).optional(),
    tags: z.array(z.string()).optional(),
    featured: z.boolean().default(false),
  }),
});

export const collections = { authors, books };
