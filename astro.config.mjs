import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import starlight from '@astrojs/starlight';
import starlightSidebarTopics from 'starlight-sidebar-topics';
import { notebooks } from './src/lib/notebooks.mjs';
import { palettes } from './src/lib/palettes.mjs';
import { remarkObsidian } from './src/lib/remark-obsidian.mjs';

export default defineConfig({
  site: 'https://notes.ruicoelho.dev',
  // Always the same port: if it is taken, fail instead of moving to the next one.
  server: { port: 4321 },
  vite: { server: { strictPort: true }, preview: { strictPort: true } },
  markdown: { processor: unified({ remarkPlugins: [remarkObsidian] }) },
  integrations: [
    starlight({
      title: "Rui's notes",
      lastUpdated: true, // date of each note's last commit
      favicon: '/favicon.svg',
      logo: { src: './src/assets/logo.svg', alt: '' },
      customCss: [
        '@fontsource-variable/schibsted-grotesk/wght.css',
        '@fontsource-variable/source-sans-3/wght.css',
        '@fontsource-variable/source-sans-3/wght-italic.css',
        '@fontsource/ibm-plex-mono/400.css',
        './src/styles/custom.css',
        './src/styles/palettes.css',
        './src/styles/open-book.css',
      ],
      expressiveCode: {
        themes: ['github-dark', 'github-light'],
        styleOverrides: {
          borderRadius: '0.375rem',
          borderColor: 'var(--sl-color-gray-5)',
          codeBackground: 'var(--code-bg)',
          frames: {
            frameBoxShadowCssValue: 'none',
            terminalBackground: 'var(--code-bg)',
            terminalTitlebarBackground: 'var(--code-bg)',
            terminalTitlebarBorderBottomColor: 'var(--sl-color-gray-5)',
          },
        },
      },
      // Applies the saved theme before the page shows, so it does not flash.
      head: [
        {
          tag: 'script',
          content: `try{const p=localStorage.getItem('palette');if(${JSON.stringify(palettes.map((p) => p.id))}.includes(p))document.documentElement.dataset.palette=p}catch{}`,
        },
        // Book opening animation (src/styles/open-book.css). It has to be in the HTML to arrive in time.
        {
          tag: 'style',
          content: '@media (prefers-reduced-motion: no-preference) { @view-transition { navigation: auto; } }',
        },
        // Page opened from a cover: hands the cover's size and position to the animation. Other pages do not animate.
        {
          tag: 'script',
          content: `addEventListener('pagereveal',(e)=>{if(!e.viewTransition)return;let b;try{b=JSON.parse(sessionStorage.getItem('open-book'));sessionStorage.removeItem('open-book')}catch{}if(!b||b.path!==location.pathname)return e.viewTransition.skipTransition();const s=Math.max(b.w/innerWidth,b.h/innerHeight),r=document.documentElement.style,v={x:b.x+'px',y:b.y+'px',w:b.w+'px',h:b.h+'px',scale:s,'clip-x':100-b.w/s/innerWidth*100+'%','clip-y':100-b.h/s/innerHeight*100+'%'};for(const k in v)r.setProperty('--book-'+k,v[k])})`,
        },
        // Analytics (Umami). `data-domains` ignores visits on localhost.
        {
          tag: 'script',
          attrs: {
            defer: true,
            src: 'https://stats.ruicoelho.dev/script.js',
            'data-website-id': 'e5721b3b-8f4f-43d3-ab8e-07540ad0718b',
            'data-domains': 'notes.ruicoelho.dev',
          },
        },
      ],
      routeMiddleware: './src/routeData.ts',
      components: {
        Footer: './src/components/Footer.astro',
        Sidebar: './src/components/Sidebar.astro',
        PageTitle: './src/components/PageTitle.astro',
        ThemeSelect: './src/components/ThemeSelect.astro',
      },
      // "Edit page" link on every note. Pages that are not notes turn it off with `editUrl: false`.
      editLink: { baseUrl: 'https://github.com/user-cube/notes/edit/main/' },
      plugins: [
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
