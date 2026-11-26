import { defineCollection, z } from 'astro:content';
import { deckFields } from '../lib/deck-schema.js';

const projects = defineCollection({
  type: 'content',
  schema: z.object({
    title:       z.string(),
    category:    z.string(),
    description: z.string(),
    stack:       z.array(z.string()),
    metrics:     z.array(
      z.object({
        label: z.string(),
        value: z.string(),
      })
    ),
    repo:        z.string().optional(),
    demo:        z.string().optional(),
    featured:    z.boolean().default(false),
    cover:       z.string().optional(),
    ...deckFields(z),
  }),
});

const blog = defineCollection({
  type: 'content',
  schema: z.object({
    title:       z.string(),
    description: z.string(),
    pubDate:     z.date(),
    category:    z.string(),
    tags:        z.array(z.string()),
    readingTime: z.number(),
    featured:    z.boolean().default(false),
    lang:        z.string().default('en'),
  }),
});

export const collections = { projects, blog };