// Project fields for the slide-deck case study. Takes `z` as an argument so the content
// config can pass Astro's zod and the tests can pass plain zod.

/** @param {typeof import('zod').z} z */
export function deckFields(z) {
  const note = z.object({
    label: z.string().min(1),
    text: z.string().min(1),
    tone: z.enum(['problem', 'result']).optional(),
  });
  const slide = z.object({
    image: z.string().min(1),
    alt: z.string().min(1), // required: text inside a slide image is invisible to screen readers
    title: z.string().min(1),
    notes: z.array(note).max(3).default([]),
  });
  return {
    slides: z.array(slide).min(1).max(5).optional(),
    pdf: z.string().optional(),
    anonymized: z.boolean().default(false),
    role: z.string().optional(),
    year: z.number().int().optional(),
  };
}
