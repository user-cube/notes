# Notes

Notas de estudo em Markdown, publicadas com [Starlight](https://starlight.astro.build).

## Ver no Mac

    npm install
    npm run dev

Abre http://localhost:4321. As alterações às notas aparecem ao gravar.

## Editar

- As notas estão em `src/content/docs/`. Podes abrir essa pasta como vault no Obsidian.
- O prefixo `01 - ` define a ordem e não aparece no site.
- Funcionam: `> [!tip]`, `[[links]]`, `![[imagens]]` e blocos `mermaid`.

## Novo notebook

1. Cria uma pasta em `src/content/docs/`, por exemplo `docker/`.
2. Cria lá um `index.md` com `title`, `description` e, se quiseres, `shortTitle` (título curto), `cover` (cor da capa, por exemplo `"#205ea6"`) `logo` (nome de um SVG em `src/assets/logos`, com `fill="currentColor"`) e `art` (desenho usado quando não há logo: `network`, `scaling`, `tree`, `graph` ou `pages`).
3. Reinicia o `npm run dev`.

## Temas

O menu no topo tem 4 temas, cada um com versão clara e escura. As cores estão em
`src/styles/palettes.css` (o tema Library está em `custom.css`) e a lista em `src/lib/palettes.mjs`.

## Changelog

A página `/changelog/` é gerada a partir do histórico git: cada commit que cria ou altera notas aparece
lá no build seguinte. No deploy é preciso o histórico completo (`fetch-depth: 0`).

## Verificar links

    npm run build
    npm run check

## Publicar

Cada push para `main` publica o site em https://notes.ruicoelho.dev (`.github/workflows/deploy.yml`).

Configurar uma vez:

1. Cria o repositório público `user-cube/notes` no GitHub, vazio.
2. Em Settings → Pages, escolhe **GitHub Actions** em Source e escreve `notes.ruicoelho.dev` em Custom domain.
3. No DNS de `ruicoelho.dev`, cria um registo CNAME: `notes` → `user-cube.github.io`.
4. Faz `git push -u origin main`.
5. Quando o certificado estiver pronto, ativa **Enforce HTTPS** em Settings → Pages.
