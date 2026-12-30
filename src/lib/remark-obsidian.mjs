import fs from 'node:fs';
import path from 'node:path';
import { visit, SKIP } from 'unist-util-visit';
import { docsDir, stripOrder, toSlug } from './notebooks.mjs';

const asides = {
  abstract: 'note', info: 'note', note: 'note', example: 'note', quote: 'note',
  tip: 'tip', success: 'tip',
  important: 'caution', warning: 'caution', caution: 'caution', question: 'caution',
  danger: 'danger', bug: 'danger', failure: 'danger',
};

/** Converts Obsidian syntax: callouts, [[links]], ![[images]] and Mermaid. */
export function remarkObsidian() {
  return (tree, file) => {
    const current = path.relative(docsDir, file.path ?? '');
    if (current.startsWith('..')) return;
    const notebook = path.join(docsDir, current.split(path.sep)[0]);

    // The site already shows the title; a "# Title" at the top of the note would repeat it.
    const start = tree.children.findIndex((n) => n.type !== 'yaml');
    if (tree.children[start]?.type === 'heading' && tree.children[start].depth === 1) tree.children.splice(start, 1);

    visit(tree, 'blockquote', toAside);
    visit(tree, 'code', (node, index, parent) => {
      if (node.lang !== 'mermaid') return;
      parent.children[index] = { type: 'html', value: `<pre class="mermaid">${escape(node.value)}</pre>` };
    });
    visit(tree, 'text', (node, index, parent) => {
      if (!node.value.includes('[[')) return;
      const nodes = replaceWikilinks(node.value, notebook, file);
      parent.children.splice(index, 1, ...nodes);
      return [SKIP, index + nodes.length];
    });
  };
}

function toAside(node) {
  const paragraph = node.children[0];
  const first = paragraph?.children?.[0];
  const match = first?.type === 'text' && first.value.match(/^\[!(\w+)\][+-]?[ \t]*/);
  if (!match) return;

  const type = match[1].toLowerCase();
  first.value = first.value.slice(match[0].length);

  // The title is the rest of the first line; what follows is the body.
  const title = [];
  const body = [];
  let inTitle = true;
  for (const child of paragraph.children) {
    if (!inTitle) body.push(child);
    else if (child.type === 'break') inTitle = false;
    else if (child.type === 'text' && child.value.includes('\n')) {
      const at = child.value.indexOf('\n');
      title.push({ type: 'text', value: child.value.slice(0, at) });
      body.push({ type: 'text', value: child.value.slice(at + 1) });
      inTitle = false;
    } else title.push(child);
  }
  const hasTitle = title.some((n) => n.type !== 'text' || n.value.trim());
  const label = hasTitle ? title : [{ type: 'text', value: type[0].toUpperCase() + type.slice(1) }];

  const rest = node.children.slice(1);
  node.type = 'containerDirective';
  node.name = asides[type] ?? 'note';
  node.attributes = {};
  node.children = [
    { type: 'paragraph', data: { directiveLabel: true }, children: label },
    ...(body.length ? [{ type: 'paragraph', children: body }] : []),
    ...rest,
  ];
}

function replaceWikilinks(value, notebook, file) {
  const nodes = [];
  let last = 0;
  for (const m of value.matchAll(/(!?)\[\[([^\]|#]*)(?:#([^\]|]*))?(?:\|([^\]]*))?\]\]/g)) {
    if (m.index > last) nodes.push({ type: 'text', value: value.slice(last, m.index) });
    last = m.index + m[0].length;
    const [, embed, target, heading, alias] = m;
    const text = alias ?? stripOrder(path.basename(target || heading));

    if (!target) {
      nodes.push({ type: 'link', url: anchor(heading), children: [{ type: 'text', value: text }] });
      continue;
    }
    const found = find(target.trim(), notebook) ?? find(target.trim(), docsDir);
    if (!found) {
      console.warn(`[notes] link with no target: ${m[0]} in ${path.relative(docsDir, file.path)}`);
      // Once the note exists this becomes a link, with no change to the text.
      nodes.push({ type: 'text', value: text }, { type: 'html', value: ' <span class="unwritten">not written yet</span>' });
    } else if (embed && !found.endsWith('.md')) {
      const url = path.relative(path.dirname(file.path), found);
      nodes.push({ type: 'image', url: encodeURI(url.startsWith('.') ? url : `./${url}`), alt: text });
    } else {
      const url = `/${toSlug(path.relative(docsDir, found))}/${heading ? anchor(heading) : ''}`;
      nodes.push({ type: 'link', url, children: [{ type: 'text', value: text }] });
    }
  }
  if (last < value.length) nodes.push({ type: 'text', value: value.slice(last) });
  return nodes;
}

/** Finds a note, an image or a folder (for a folder, returns its first note). */
function find(target, root) {
  const files = fs.readdirSync(root, { recursive: true }).sort();
  const matches = (f, name) => f === name || f.endsWith(`/${name}`);
  const hit = files.find((f) => matches(f, `${target}.md`)) ?? files.find((f) => matches(f, target));
  if (!hit) return;
  if (!fs.statSync(path.join(root, hit)).isDirectory()) return path.join(root, hit);
  const first = files.find((f) => f.startsWith(`${hit}/`) && f.endsWith('.md'));
  return first && path.join(root, first);
}

const anchor = (h) => `#${h.trim().toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, '').replace(/\s/g, '-')}`;
const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
