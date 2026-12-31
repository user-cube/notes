import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';

/** A book with no notes yet shows as a draft. */
export const countLabel = (n) => (n === 0 ? 'Draft' : n === 1 ? '1 note' : `${n} notes`);

/** What the cover shows. `wip` books have notes, but not final ones. */
export const bookLabel = ({ count, wip }) => (wip && count ? `Draft · ${countLabel(count)}` : countLabel(count));

export const docsDir = path.resolve('src/content/docs');

/** "01 - The Shell" -> "The Shell". The number only sorts the files. */
export const stripOrder = (text) => text.replace(/^\d+\s*-\s*/, '');

const slug = (text) =>
  stripOrder(text)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** "linux/01 - Linux Basics/01 - The Shell.md" -> "linux/linux-basics/the-shell" */
export function toSlug(file) {
  const parts = file
    .replace(/\.mdx?$/, '')
    .split('/')
    .map(slug);
  if (parts.length > 1 && parts.at(-1) === 'index') parts.pop();
  return parts.join('/');
}

// Bookcloth tones: similar lightness, all above 6:1 contrast with white.
const covers = ['#1d4f7e', '#1f5c4a', '#923d28', '#6d3356', '#815b1f', '#115968', '#4b5d28', '#52407d'];

const listNotes = (dir) =>
  fs
    .readdirSync(dir, { recursive: true })
    .filter((f) => /\.mdx?$/.test(f) && path.basename(f) !== 'index.md')
    .sort();

/** A notebook's folders, each linking to its first note. */
const listChapters = (name) =>
  fs
    .readdirSync(path.join(docsDir, name), { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort()
    .map((dir) => ({ dir, notes: listNotes(path.join(docsDir, name, dir)) }))
    .filter(({ notes }) => notes.length)
    .map(({ dir, notes }) => ({
      title: stripOrder(dir),
      count: notes.length,
      href: `/${toSlug(`${name}/${dir}/${notes[0]}`)}/`,
    }));

/** Every folder with an index.md is a notebook: its title, description and cover come from there. */
export const notebooks = fs
  .readdirSync(docsDir, { withFileTypes: true })
  .filter((d) => d.isDirectory() && fs.existsSync(path.join(docsDir, d.name, 'index.md')))
  .map(({ name }, i) => {
    const text = fs.readFileSync(path.join(docsDir, name, 'index.md'), 'utf8');
    const meta = parse(text.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '') ?? {};
    return {
      id: slug(name),
      dir: name,
      label: meta.title ?? name,
      shortTitle: meta.shortTitle ?? (meta.title ?? name).replace(/ Notes$/, ''),
      description: meta.description ?? '',
      icon: meta.icon ?? 'open-book',
      cover: meta.cover ?? covers[i % covers.length],
      art: meta.art ?? 'pages',
      logo: meta.logo,
      shelf: meta.shelf ?? 'Other',
      order: meta.order ?? 99,
      wip: meta.wip ?? false,
      count: listNotes(path.join(docsDir, name)).length,
      chapters: listChapters(name),
    };
  });

// Shelves on the home page, in this order. Any not listed here go last.
const shelfOrder = ['Kubernetes', 'Cloud & Infrastructure'];
const rank = (name) => (shelfOrder.includes(name) ? shelfOrder.indexOf(name) : shelfOrder.length);

/** Notebooks grouped by `shelf` and, within each shelf, sorted by `order` and title. */
export const shelves = [...new Set(notebooks.map((n) => n.shelf))]
  .sort((a, b) => rank(a) - rank(b) || a.localeCompare(b))
  .map((name) => ({
    name,
    books: notebooks
      .filter((n) => n.shelf === name)
      .sort((a, b) => a.order - b.order || a.shortTitle.localeCompare(b.shortTitle)),
  }));
