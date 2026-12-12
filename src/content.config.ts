import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

const link = z.object({ label: z.string(), href: z.url() });

/** One file per case in src/content/work. `layout` decides where it sits on the home page. */
const work = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/work' }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string(),
        kicker: z.string(),
        summary: z.string(),
        layout: z.enum(['feature', 'card', 'next']),
        order: z.number(),
        cover: image().optional(),
        alt: z.string().optional(),
        /** Optional square logo, shown beside the kicker. */
        logo: image().optional(),
        logoAlt: z.string().optional(),
        objectPosition: z.string().default('50% 50%'),
        status: z.string().optional(),
        links: z.array(link).default([]),
      })
      .refine((d) => d.layout === 'next' || (d.cover && d.alt), {
        message: 'feature and card entries need a cover image and alt text',
      })
      .refine((d) => !d.logo || d.logoAlt, { message: 'an entry with a logo needs logoAlt' }),
});

/** Gloo, co-founder credits and contract clients. */
const experience = defineCollection({
  loader: file('./src/content/experience.yaml'),
  schema: z.object({
    label: z.string(),
    order: z.number(),
    text: z.string().optional(),
    items: z.array(z.object({ name: z.string(), href: z.url().optional() })).default([]),
  }),
});

/** The compact "Also built" list. */
const index = defineCollection({
  loader: file('./src/content/index.yaml'),
  schema: ({ image }) =>
    z
      .object({
        name: z.string(),
        order: z.number(),
        summary: z.string(),
        type: z.string(),
        href: z.url().optional(),
        /** Optional screenshot, shown under the summary. Paths are relative to index.yaml. */
        image: image().optional(),
        alt: z.string().optional(),
      })
      .refine((d) => !d.image || d.alt, { message: 'an entry with an image needs alt text' }),
});

export const collections = { work, experience, index };
