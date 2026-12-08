import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const research = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/research" }),
  schema: z.object({
    title: z.string(),
    authors: z.string(),
    venue: z.string(),
    year: z.number(),
    // Organization that set and co-supervised the project, named in text only
    partner: z.string().optional(),
    description: z.string(),
    featured: z.boolean().default(false),
    tags: z.array(z.string()).default([]),
    order: z.number().default(99),
  }),
});

const training = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/training" }),
  schema: z.object({
    title: z.string(),
    audience: z.string(),
    duration: z.string().optional(),
    year: z.number().optional(),
    description: z.string(),
    featured: z.boolean().default(false),
    tags: z.array(z.string()).default([]),
    order: z.number().default(99),
    // Optional testimonial
    testimonial: z.object({
      quote: z.string(),
      attribution: z.string(),
    }).optional(),
  }),
});

const partnerships = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/partnerships" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    featured: z.boolean().default(false),
    // Comparison table on /partnerships (featured engagements only)
    gets: z.string().optional(),
    time: z.string().optional(),
    funding: z.string().optional(),
    tags: z.array(z.string()).default([]),
    order: z.number().default(99),
    // Optional link to another page
    link: z.string().optional(),
  }),
});

// Blog posts: one folder per post, so images and (for .mdx posts) components
// sit beside the text. Plain posts are index.md (editable in Sveltia CMS at
// /admin/); interactive posts are index.mdx and written in code only.
const blog = defineCollection({
  loader: glob({ pattern: "*/index.{md,mdx}", base: "./src/content/blog" }),
  schema: ({ image }) => z.object({
    title: z.string(),
    // One or two sentences: shown on /blog, in the feed and as the page description
    description: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    authors: z.array(z.string()).min(1),
    tags: z.array(z.string()).default([]),
    cover: image().optional(),
    coverAlt: z.string().optional(),
    // Drafts appear in `npm run dev` and SHOW_DRAFTS=1 builds only
    draft: z.boolean().default(false),
  }).refine((post) => !post.cover || post.coverAlt, {
    message: "coverAlt is required when cover is set",
    path: ["coverAlt"],
  }),
});

export const collections = {
  research,
  training,
  partnerships,
  blog,
};
