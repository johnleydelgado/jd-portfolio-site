# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build & Development Commands

```bash
npm run dev      # Start development server at http://localhost:3000
npm run build    # Build for production
npm start        # Start production server
npm run lint     # Run ESLint
```

No test framework is currently configured.

## Architecture Overview

This is a **Next.js 16 portfolio site** using the App Router, React 19, TypeScript 5, and Tailwind CSS 4.

### Directory Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── layout.tsx         # Root layout (fonts: Nunito body, Oswald headings)
│   ├── page.tsx           # Home page (portfolio sections)
│   ├── globals.css        # CSS variables, dark theme, custom animations
│   └── pse-dividends/     # PSE Dividends dashboard feature
├── components/
│   ├── common/            # Portfolio sections (Navbar, Hero, About, etc.)
│   └── ui/                # shadcn/ui components (button, card, badge, etc.)
└── lib/utils.ts           # cn() utility (clsx + tailwind-merge)
```

### Key Patterns

- **Dark mode by default**: Root HTML has `class="dark"`, theme colors defined via CSS variables
- **Component conventions**: Server Components by default; use `"use client"` for interactivity (state, effects, event handlers)
- **Styling**: Tailwind utilities + shadcn/ui components (New York style). Use `cn()` for conditional classes
- **Path alias**: `@/*` maps to `./src/*`

### shadcn/ui Integration

Components live in `src/components/ui/`. Add new components via:
```bash
npx shadcn@latest add <component-name>
```

Configuration is in `components.json` (style: new-york, baseColor: neutral, icons: lucide).

### External Data

The PSE Dividends page (`/pse-dividends`) fetches from `https://n8n-leadgen.org/webhook/pse-dividends`. This is a client-side fetch with loading/error states.

### Static Assets

- `/public/hero-portrait.jpg` - Profile image
- `/public/resume.pdf` - Resume download
- `/public/projects/` - Project images

Use Next.js `Image` component for optimized images.
