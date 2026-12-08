import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'blog'>;

// Drafts are visible while developing and in SHOW_DRAFTS=1 builds (used by
// tests and for previewing locally), never in a normal production build.
// Only "1" or "true" count, so SHOW_DRAFTS=0 can't publish drafts by accident.
const showDrafts = import.meta.env.DEV || ['1', 'true'].includes(process.env.SHOW_DRAFTS ?? '');

/** Posts to publish, newest first. The single source for /blog, posts and the feed. */
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection('blog', (post) => showDrafts || !post.data.draft);
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf() || a.id.localeCompare(b.id));
}

const dateFormat = new Intl.DateTimeFormat('en-CA', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  // Frontmatter dates are date-only and parse as UTC midnight; format in UTC
  // so Toronto readers don't see the previous day.
  timeZone: 'UTC',
});

export const formatDate = (date: Date) => dateFormat.format(date);
export const isoDate = (date: Date) => date.toISOString().slice(0, 10);
export const formatAuthors = (authors: string[]) =>
  authors.length <= 2 ? authors.join(' and ') : `${authors.slice(0, -1).join(', ')} and ${authors.at(-1)}`;
