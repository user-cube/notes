import { defineRouteMiddleware, type StarlightRouteData } from '@astrojs/starlight/route-data';
import { stripOrder } from './lib/notebooks.mjs';

function clean(entries: StarlightRouteData['sidebar']) {
  for (const entry of entries) {
    entry.label = stripOrder(entry.label);
    if (entry.type === 'group') clean(entry.entries);
  }
}

// Tira o "01 - " dos títulos no site; os ficheiros ficam como estão.
export const onRequest = defineRouteMiddleware(async (context, next) => {
  await next();
  const { sidebar, pagination, entry, head } = context.locals.starlightRoute;
  clean(sidebar);
  for (const link of [pagination.prev, pagination.next]) if (link) link.label = stripOrder(link.label);
  entry.data.title = stripOrder(entry.data.title);
  for (const tag of head) {
    if (tag.tag === 'title' && tag.content) tag.content = stripOrder(tag.content);
    if (tag.attrs?.property === 'og:title') tag.attrs.content = stripOrder(String(tag.attrs.content));
  }
});
