# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

octokit-json is a lightweight JSON data explorer built with SolidJS and Vite. It
renders parsed JSON as a GitHub-dark "JSON·GRID" — a header + toolbar +
collapsible input panel, with two interchangeable views (Table and Tree) for
the same data, plus a slide-in detail drawer for nested values and toast
notifications. The design source of truth is `docs/design_json_grid.html`.

## Development Commands

```bash
# Start development server (runs on port 3000)
pnpm dev

# Build for production (TypeScript check + Vite bundle)
pnpm build

# Preview production build
pnpm preview

# Run unit tests (Vitest)
pnpm test:run

# Run end-to-end tests (Playwright)
pnpm test:e2e
```

## Technology Stack

- **Framework**: SolidJS (reactive UI framework)
- **Build Tool**: Vite
- **Language**: TypeScript with JSX
- **Styling**: Tailwind CSS v4 (arbitrary GitHub-dark hex values + theme tokens)
- **Fonts**: JetBrains Mono (code) + IBM Plex Sans (UI), loaded via Google Fonts in `index.html`
- **Testing**: Vitest (unit) + Playwright (e2e)
- **Package Manager**: pnpm (use pnpm, not npm or yarn)

## Architecture

### Component Structure

```
App.tsx                 - State holder + layout shell (header / toolbar / input / grid / drawer)
├── components/Header.tsx        - Brand mark, root summary, type legend
├── components/Toolbar.tsx       - Input toggle, Table/Tree switch, search, flatten, columns menu, copy
├── components/InputPanel.tsx    - Collapsible textarea + Parse/Upload/Sample/Clear + error
├── components/JsonGrid.tsx      - View switcher (Table ⇄ Tree) + empty state
│   ├── components/JsonTable.tsx - Sticky-header table: sort, type hints, inline edit, inspect
│   └── components/JsonTree.tsx  - Recursive collapsible tree (also used by the drawer)
├── components/DetailDrawer.tsx  - Right-side slide-in inspector for nested values
├── components/Toast.tsx         - ToastProvider context + bottom-centre toast
└── components/ui/styles.ts      - Shared button-class builders (seg / pill / outline / primary)
```

### State & Data Flow

`App.tsx` owns all shared state (`data`, `mode`, `search`, `flatten`,
`hiddenCols`, `sortKey/sortDir`, `drawer`, …) as SolidJS signals and derives the
table model / filtered+sorted rows / count label via `createMemo`. Pure JSON
logic (type detection, flattening, schema inference, path get/set, clipboard)
lives in **`src/lib/json.ts`** so it stays framework-agnostic and unit-testable.

1. User pastes JSON in `InputPanel` → **Parse** runs `JSON.parse` → `data` updates.
2. `buildTableModel(data, flatten)` infers columns (union of keys; or key/value
   for scalar objects; or a single `value` column for primitive arrays).
3. `JsonGrid` renders `JsonTable` (Table mode) or `JsonTree` (Tree mode).
4. Clicking a scalar cell copies it; clicking a nested cell opens `DetailDrawer`;
   double-clicking an editable cell enters inline edit (writes back to `data`
   and the textarea).

### Key Patterns

- **State Management**: SolidJS signals (`createSignal`) + `createMemo` for derived data.
- **Type colours**: `TYPE_COLORS` in `lib/json.ts` (string #7ee787, number #79c0ff,
  boolean #d2a8ff, null #ff7b72, object/array #e3b341).
- **Styling**: GitHub-dark palette via Tailwind arbitrary values (e.g. `bg-[#0d1117]`);
  global theme tokens, scrollbars, fonts, and the `jgToast` keyframe in `src/style.css`.
- **Cleanup**: Use `onCleanup` for effects that create subscriptions or timers.

## Path Aliases

TypeScript path alias `@/*` maps to `./src/*`. Configure in both `tsconfig.json` and `vite.config.ts`.

## Styling Conventions

- Use Tailwind utility classes with arbitrary hex values for the GitHub-dark palette
- Shared button class builders (`seg`, `pill`, `outlineBtn`, `primaryBtn`, `ghostBtn`)
  live in `src/components/ui/styles.ts`
- Global dark theme + custom scrollbar + toast keyframe in `src/style.css`

## Build Output

- Build directory: `dist/`
- Deployed via Cloudflare Pages (see `wrangler.jsonc`)
- TypeScript runs in strict mode but emits nothing (Vite handles compilation)
