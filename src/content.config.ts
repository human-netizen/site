import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      order: z.number(),
      // Featured projects get a card with an image and a case-study page.
      featured: z.boolean().default(false),
      // A rank colour from the Codeforces ladder, used for the project's accents.
      tone: z.enum(['newbie', 'pupil', 'specialist', 'expert', 'cm', 'master']).default('specialist'),
      summary: z.string(),
      role: z.string(),
      period: z.string(),
      status: z.string().optional(),
      stack: z.array(z.string()),
      highlights: z.array(z.string()).default([]),
      links: z.object({
        live: z.url().optional(),
        liveNote: z.string().optional(),
        code: z.url(),
      }),
      image: z
        .object({
          src: image(),
          alt: z.string(),
          position: z.string().default('center'),
        })
        .optional(),
    }),
});

export const collections = { projects };
