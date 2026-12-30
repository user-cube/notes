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

const covers = ['#205ea6', '#1c6c66', '#af3029', '#5e409d', '#536907', '#a02f6f', '#9d4310', '#403e3c'];

const countNotes = (dir) =>
  fs.readdirSync(dir, { recursive: true }).filter((f) => /\.mdx?$/.test(f) && path.basename(f) !== 'index.md').length;

/** Cada pasta com um index.md é um notebook: título, descrição, ícone e cor da capa vêm de lá. */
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
      count: countNotes(path.join(docsDir, name)),
    };
  });
