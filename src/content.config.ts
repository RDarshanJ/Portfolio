import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// One file per case study in src/content/work/.
// The homepage builds a bento for each one, sorted by `order`.
const stat = z.object({
  value: z.string(),   // the big number, e.g. "24%"
  label: z.string(),   // the words under it
});

const work = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/work' }),
  schema: z.object({
    order: z.number(),                  // 1 shows first
    draft: z.boolean().default(false),  // true hides it from the site
    client: z.string(),                 // e.g. "CareAsOne Family"
    title: z.string(),
    summary: z.string().optional(),     // one or two plain lines under the title                  // what you did, in one line
    tags: z.array(z.string()).max(4),   // category pills
    role: z.string(),
    platform: z.string(),
    year: z.string(),
    // Where the tiles link. Leave empty to use this site's own page at /work/<file-name>.
    caseStudyUrl: z.string().optional(),  // a page on this site (/work/...) or an outside link
    impact: stat.optional(),
    // Or a few points that matter most for this project, shown instead of one big number.
    points: z.array(stat).max(4).optional(),
    pointsTitle: z.string().optional(),
    // A secondary link, e.g. the live site, shown on the device tile.
    live: z.object({ label: z.string(), href: z.string().url() }).optional(),
    before: stat.optional(),
    after: stat.optional(),
    note: z.string().optional(),        // small line under before/after
    // A working prototype in public/prototypes/<folder>/index.html, shown in the phone.
    prototype: z
      .object({
        src: z.string(),
        title: z.string(),
      })
      .optional(),
    // Or a still image of the app, shown in the phone instead.
    screen: z.string().optional(),
    // Or several stills that fade from one to the next, like a short demo.
    screens: z.array(z.string()).optional(),
    // Optional label for each screen, shown as a guided step under the laptop.
    steps: z.array(z.string()).optional(),
    // Which device the screens sit in. Phone unless set to laptop.
    // Soft blurred image behind the mockup, picked to suit the project.
    backdrop: z.string().optional(),
    device: z.enum(['phone', 'laptop']).default('phone'),
  }),
});

export const collections = { work };
