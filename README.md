<div align="center">
  <h2>Xthing</h2>
  <em>Fullscreen mockup mode for posts on X.</em>
</div>

## Features

- Adds a **Fullscreen** option to post menus (`...`).
- Opens the selected post in a fullscreen overlay.
- Quick inline editing across primary and quoted identities:
  - text, handle, counts, date
  - avatar and company icon swaps
  - verification badge cycling
  - quoted tweet removal
- Copy the fullscreen post as **PNG**.

## Quick Start

```bash
bun install
bun run build
```

## Development

```bash
bun run check
```

The project now uses:

- `oxfmt` for formatting
- `oxlint` for linting
- `bun test` for utility coverage
- `tsc --noEmit` for type-checking

Git hooks are installed automatically via `bun install` and enforce the same checks plus conventional commit messages.

## Load in Chrome

1. Open `chrome://extensions`
2. Enable **Developer mode**
3. Click **Load unpacked**
4. Select `dist/`
