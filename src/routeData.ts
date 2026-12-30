import { defineRouteMiddleware, type StarlightRouteData } from '@astrojs/starlight/route-data';
import { notebooks, stripOrder } from './lib/notebooks.mjs';

function clean(entries: StarlightRouteData['sidebar']) {
  for (const entry of entries) {
    entry.label = stripOrder(entry.label);
    if (entry.type === 'group') clean(entry.entries);
  }
}

// Removes "01 - " from titles in the site; the files stay as they are.
export const onRequest = defineRouteMiddleware(async (context, next) => {
  await next();
  const route = context.locals.starlightRoute;
  const { sidebar, pagination, entry, head } = route;
  // The notebook's index is already at the top of the sidebar, next to the cover.
  const index = `/${route.id.split('/')[0]}/`;
  route.sidebar = sidebar.filter((item) => item.type !== 'link' || item.href !== index);
  clean(sidebar);
  for (const link of [pagination.prev, pagination.next]) if (link) link.label = stripOrder(link.label);
  entry.data.title = stripOrder(entry.data.title);
  // Each notebook's pages use its cover colour.
  const book = notebooks.find((n) => n.id === route.id.split('/')[0]);
  if (book) head.push({ tag: 'style', attrs: {}, content: `html:root{--book:${book.cover}}` });
  for (const tag of head) {
    if (tag.tag === 'title' && tag.content) tag.content = stripOrder(tag.content);
    if (tag.attrs?.property === 'og:title') tag.attrs.content = stripOrder(String(tag.attrs.content));
  }
});
