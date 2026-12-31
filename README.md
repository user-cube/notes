# Rui's notes

My study notes on Kubernetes, cloud, Linux and Terraform, all in one place. Each topic is a book on the shelf.

**Read them at [notes.ruicoelho.dev](https://notes.ruicoelho.dev).**

![The library: one book per topic, grouped by shelf](docs/library.png)

![A note in dark mode, with the chapters on the left and a diagram](docs/note.png)

## About these notes

All notes are handwritten in Portuguese for my own study. They are then translated and improved by AI, to make them easier to read and to give more context to readers who haven't taken the courses.

They are personal study notes, not affiliated with or endorsed by AWS, HashiCorp or the Linux Foundation. Product names and logos are trademarks of their owners.

## Books

| Shelf | Book | Status |
|---|---|---|
| Kubernetes | [KCNA](src/content/docs/kcna/index.md) | Available |
| Kubernetes | [CKA](src/content/docs/cka/index.md) | Draft, work in progress |
| Kubernetes | [Kubernetes Autoscaling](src/content/docs/kubernetes-autoscaling/index.md) | Available |
| Cloud & Infrastructure | [AWS Networking](src/content/docs/aws-networking/index.md) | Available |
| Cloud & Infrastructure | [Linux](src/content/docs/linux/index.md) | Available |
| Cloud & Infrastructure | [Terraform Associate 004](src/content/docs/terraform-associate/index.md) | Available |

## Practice for the exam

To test what you know after studying, use [Sea Trials](https://seatrials.ruicoelho.dev), my free site with practice exams for the KCNA and other CNCF certifications.

## Found a mistake?

Use the links at the end of any note:

- **Edit page** opens the file on GitHub, where you can correct it and create a pull request
- **Report a problem** and **Suggest an improvement** open an issue with the note already filled in. You can also [open an issue here](https://github.com/user-cube/notes/issues/new/choose)

## Run it locally

You need Node.js 22.23.4 or later.

```bash
npm install
npm run dev
```

Open http://localhost:4321. The port is always the same: if it is in use, the server does not start. Changes to the notes show up when you save. Search only works on the built site:

```bash
npm run build
npm run preview
```

After a build, `npm run check` looks for broken links and images. Every pull request runs both.

## Write a note

Notes are Markdown files in `src/content/docs/`, which also opens as an [Obsidian](https://obsidian.md) vault.

- One folder per book, one subfolder per chapter, one file per note
- The `01 - ` prefix sets the order and is not shown on the site
- Obsidian syntax works: `> [!tip]` callouts, `[[links]]` and `![[images]]`. So do `mermaid` diagrams
- A `[[link]]` to a note that doesn't exist yet is marked as "not written yet", and becomes a link once you create it

## Convert handwritten notes

On a Mac with the Xcode command line tools, this reads the text of a handwritten or scanned PDF:

```bash
npm run ocr -- my-notes.pdf
npm run ocr -- my-notes.pdf --pages 81-120
```

- The text goes to `.ocr/my-notes/`, one file per page. Lines the OCR is not sure about end in `[?]`
- Pages that were already converted are only replaced with `--force`
- Add technical words from new topics to `scripts/ocr-words.txt`, to get better results

The OCR runs on the Mac and does not send anything. PDFs and `.ocr` are ignored by Git. If you give the extracted text to an AI, that text leaves your machine.

## Versions

Each merge to `main` publishes the site. If the changes need it, it also creates a [release](https://github.com/user-cube/notes/releases) with a new version, based on the commit messages:

| Commit | Example | Version |
|---|---|---|
| `feat` | `feat(kcna): add storage notes` | 1.2.0 → 1.3.0 |
| `fix` | `fix(linux): correct the chmod example` | 1.2.0 → 1.2.1 |
| `feat!`, or `BREAKING CHANGE:` in the message | `feat!: change the address of the notes` | 1.2.0 → 2.0.0 |
| `docs`, `chore`, `ci` and others | `docs: update the README` | No new version |

Pull requests are merged with squash, so the title of the pull request is the commit message that counts.

## Add a book

Create a folder in `src/content/docs/` with an `index.md`, then restart `npm run dev`:

```yaml
---
title: Certified Kubernetes Application Developer Notes
shortTitle: CKAD
description: Study notes for the CKAD exam.
shelf: Kubernetes
order: 3
logo: kubernetes
cover: "#4b5d28"
---
```

| Field | What it does |
|---|---|
| `title`, `description` | The book's page and its entry on the home page |
| `shortTitle` | Title on the cover. Defaults to `title` |
| `shelf`, `order` | Shelf on the home page, and position on it. The order of the shelves is set in `src/lib/notebooks.mjs` |
| `wip` | `true` marks the book as a draft on its cover and on every note. Remove it when the notes are final |
| `cover` | Cover colour |
| `logo` | Name of an SVG in `src/assets/logos`, drawn with `fill="currentColor"` |
| `art` | Drawing used when there is no logo: `network`, `scaling`, `tree`, `graph` or `pages` |

A book with no notes yet shows up as "Draft".

## How it works

Built with [Astro](https://astro.build) and [Starlight](https://starlight.astro.build).

| What | Where |
|---|---|
| Home page and shelves | `src/components/Library.astro`, `src/lib/notebooks.mjs` |
| Obsidian syntax | `src/lib/remark-obsidian.mjs` |
| Themes, each in light and dark | `src/lib/palettes.mjs`, `src/styles/palettes.css`, `src/styles/custom.css` |
| Book opening animation | `src/styles/open-book.css` |
| Changelog, generated from the git history | `src/lib/changelog.mjs` |
| Versions and releases | `.releaserc.json`, `.github/workflows/deploy.yml` |
