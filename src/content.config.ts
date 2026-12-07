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

export const collections = {
  research,
  training,
  partnerships,
};
