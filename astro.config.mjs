import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import starlight from '@astrojs/starlight';
import starlightThemeFlexoki from 'starlight-theme-flexoki';
import starlightSidebarTopics from 'starlight-sidebar-topics';
import { notebooks } from './src/lib/notebooks.mjs';
import { remarkObsidian } from './src/lib/remark-obsidian.mjs';

export default defineConfig({
  site: 'https://notes.ruicoelho.dev',
  markdown: { processor: unified({ remarkPlugins: [remarkObsidian] }) },
  integrations: [
    starlight({
      title: "Rui's notes",
      lastUpdated: true, // data do último commit de cada nota
      favicon: '/favicon.svg',
      customCss: ['./src/styles/custom.css'],
      routeMiddleware: './src/routeData.ts',
      components: {
        Footer: './src/components/Footer.astro',
        Sidebar: './src/components/Sidebar.astro',
      },
      // Ativar quando o repo existir no GitHub:
      // editLink: { baseUrl: 'https://github.com/user-cube/notes/edit/main/' },
      plugins: [
        starlightThemeFlexoki({ accentColor: 'cyan' }),
        starlightSidebarTopics(
          notebooks.map(({ id, dir, label, icon }) => ({
            id,
            label,
            icon,
            link: `/${id}/`,
            items: [{ autogenerate: { directory: dir } }],
          })),
        ),
      ],
    }),
  ],
});
