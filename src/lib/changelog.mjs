import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { parse } from 'yaml';
import { docsDir, notebooks, stripOrder, toSlug } from './notebooks.mjs';

const git = (...args) => execFileSync('git', args, { cwd: docsDir, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

function readLog() {
  try {
    if (git('rev-parse', '--is-shallow-repository').trim() === 'true')
      console.warn('[changelog] histórico git incompleto: usa fetch-depth: 0 no deploy, senão as datas ficam erradas');
    return git('-c', 'core.quotepath=false', 'log', '--no-merges', '-M', '--relative', '--name-status', '--format=@%as', '--', '.');
  } catch {
    console.warn('[changelog] sem histórico git: a página fica vazia');
    return '';
  }
}

const isNote = (file) => /\.mdx?$/.test(file) && file.includes('/') && path.basename(file) !== 'index.md' && fs.existsSync(path.join(docsDir, file));

function describe(file) {
  const meta = parse(fs.readFileSync(path.join(docsDir, file), 'utf8').match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '') ?? {};
  const [dir, ...rest] = file.split('/');
  return {
    file,
    dir,
    chapter: rest.length > 1 ? stripOrder(rest[0]) : '',
    title: stripOrder(String(meta.title ?? path.basename(file).replace(/\.mdx?$/, ''))),
    href: `/${toSlug(file)}/`,
  };
}

/** Notas novas e atualizadas, por dia e por notebook, do mais recente para o mais antigo. */
export function changelog() {
  const renamed = new Map(); // nome antigo -> nome atual
  const added = new Map(); // nota -> dia em que apareceu
  const touched = new Map(); // dia -> notas alteradas
  let day = '';
  for (const line of readLog().split('\n')) {
    if (line.startsWith('@')) day = line.slice(1);
    const [status, from, to] = line.split('\t');
    if (!from) continue;
    const file = renamed.get(to ?? from) ?? to ?? from;
    if (status[0] === 'R') renamed.set(from, file);
    if (!isNote(file)) continue;
    if (status === 'A') added.set(file, day);
    // Mudar só o nome do ficheiro não conta como atualização.
    else if (status !== 'R100') touched.set(day, (touched.get(day) ?? new Set()).add(file));
  }

  const days = [...new Set([...added.values(), ...touched.keys()])].sort().reverse();
  return days
    .map((date) => ({
      date,
      books: notebooks
        .map((book) => {
          const pick = (files) => files.filter((f) => f.startsWith(`${book.dir}/`)).sort().map(describe);
          return {
            book,
            added: pick([...added].filter(([, d]) => d === date).map(([f]) => f)),
            updated: pick([...(touched.get(date) ?? [])].filter((f) => added.get(f) !== date)),
          };
        })
        .filter(({ added, updated }) => added.length || updated.length),
    }))
    .filter(({ books }) => books.length);
}
