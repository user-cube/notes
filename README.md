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
2. Cria lá um `index.md` com `title`, `description` e, se quiseres, `icon`, `cover` (cor da capa, por exemplo `"#205ea6"`) e `shortTitle` (título curto para a capa).
3. Reinicia o `npm run dev`.

Ícones: https://starlight.astro.build/reference/icons/

## Verificar links

    npm run build
    npm run check
