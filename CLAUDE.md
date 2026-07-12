# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

octokit-json is a lightweight JSON data explorer built with SolidJS and Vite. It provides a split-pane interface with a Monaco editor on the left for editing JSON and a smart grid/table view on the right for visualizing JSON structures.

## Development Commands

```bash
# Start development server (runs on port 3000)
pnpm dev

# Build for production (TypeScript check + Vite bundle)
pnpm build

# Preview production build
pnpm preview
```

## Technology Stack

- **Framework**: SolidJS (reactive UI framework)
- **Build Tool**: Vite
- **Language**: TypeScript with JSX
- **Styling**: Tailwind CSS v4
- **Editor**: Monaco Editor (VS Code editor core)
- **Virtualization**: @tanstack/solid-virtual for large data rendering
- **Package Manager**: pnpm (use pnpm, not npm or yarn)

## Architecture

### Component Structure

```
App.tsx - Main application with split-pane layout
├── CodeEditor.tsx - Monaco-based JSON editor
│   └── Toolbar: Format, Minify, Copy, Paste, Clear buttons
└── JsonGrid.tsx - Smart JSON viewer
    ├── JsonTable.tsx - Virtualized table view for arrays
    └── Recursive tree view for objects
```

### Data Flow

1. User edits JSON in Monaco editor (left pane)
2. Real-time validation and parsing via `JSON.parse()`
3. Parsed data passed to `JsonGrid` component
4. `JsonGrid` determines view type based on data structure:
   - Arrays → Table view with virtualization, sorting, filtering
   - Objects → Recursive tree view with collapsible nodes

### Key Patterns

- **State Management**: Use SolidJS signals (`createSignal`) for reactive state
- **Editor Setup**: Monaco requires worker configuration - see `CodeEditor.tsx`
- **Virtual Scrolling**: Essential for large JSON arrays - uses `@tanstack/solid-virtual`
- **Cleanup**: Always use `onCleanup` for effects that create subscriptions or timers

## Path Aliases

TypeScript path alias `@/*` maps to `./src/*`. Configure in both `tsconfig.json` and `vite.config.ts`.

## Styling Conventions

- Use Tailwind utility classes
- Combine class names with `cn()` utility from `src/lib/utils.ts` (clsx + tailwind-merge)
- Dark theme with CSS variables defined in `src/style.css`
- UI components follow Kobalte patterns for accessibility

## Build Output

- Build directory: `dist/`
- Deployed via Cloudflare Pages (see `wrangler.jsonc`)
- TypeScript runs in strict mode but emits nothing (Vite handles compilation)
