import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';

export const docsDir = path.resolve('src/content/docs');

/** "01 - The Shell" -> "The Shell". O número só serve para ordenar os ficheiros. */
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

// Tons de tecido de encadernação: luminosidade parecida, todos com contraste acima de 6:1 com branco.
const covers = ['#1d4f7e', '#1f5c4a', '#923d28', '#6d3356', '#815b1f', '#115968', '#4b5d28', '#52407d'];

const listNotes = (dir) =>
  fs
    .readdirSync(dir, { recursive: true })
    .filter((f) => /\.mdx?$/.test(f) && path.basename(f) !== 'index.md')
    .sort();

/** As pastas de um notebook, com o link para a primeira nota de cada uma. */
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

/** Cada pasta com um index.md é um notebook: título, descrição e capa vêm de lá. */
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
      count: listNotes(path.join(docsDir, name)).length,
      chapters: listChapters(name),
    };
  });
