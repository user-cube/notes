import path from 'node:path';
import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import type { Loader } from 'astro/loaders';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';
import { toSlug } from './lib/notebooks.mjs';

/** Takes the sidebar order from the file name ("03 - Routing.md"), and the title if it is missing. */
function notesLoader(): Loader {
  const docs = docsLoader({ generateId: ({ entry }) => toSlug(entry) });
  return {
    ...docs,
    load: (context) =>
      docs.load({
        ...context,
        parseData: (props) => {
          const name = path.basename(props.filePath ?? '').replace(/\.mdx?$/, '');
          const number = (text: string) => Number(text.match(/^(\d+)\s*-/)?.[1] ?? NaN);
          // Chapters sort by their own number, even if their first note is not "01". With no number, they go last.
          const chapter = number(path.basename(path.dirname(props.filePath ?? '')));
          const order = name === 'index' ? 0 : (Number.isNaN(chapter) ? 999 : chapter) * 1000 + number(name);
          const data: any = { title: name, ...props.data };
          if (!Number.isNaN(order)) data.sidebar = { order, ...data.sidebar };
          return context.parseData({ ...props, data });
        },
      }),
  };
}

export const collections = {
  docs: defineCollection({
    loader: notesLoader(),
    schema: docsSchema({
      extend: z.object({ tags: z.array(z.string()).optional(), icon: z.string().optional(), cover: z.string().optional(), shortTitle: z.string().optional(), art: z.string().optional(), logo: z.string().optional(), shelf: z.string().optional(), order: z.number().optional(), wip: z.boolean().optional() }),
    }),
  }),
};
