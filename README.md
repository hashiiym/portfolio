# Muhammed Hashim C H — Portfolio 2.0

A personal portfolio for electronics, embedded systems, IoT, and software engineering — structured around **Monochrome Duality** (`Hardware Lab` and `Software Studio`) and built with Next.js App Router, TypeScript, Tailwind CSS v4, Motion, and local MDX.

## Architecture Overview

- **Framework**: Next.js 16 (App Router) + React 19 + TypeScript (`strict: true`)
- **Styling**: Tailwind CSS v4 (`@tailwindcss/postcss`) + global monochrome design tokens (`src/styles/tokens.css`)
- **Animations**: `motion/react` with `<MotionConfig reducedMotion="user">`, shared `layoutId` segmented toggle indicator (`ProjectWorldToggle`), and `AnimatePresence` showcase transitions (`ProjectShowcase`)
- **Content**: Typed project/profile metadata (`src/lib/projects.ts`, `src/lib/site.ts`) and repository-managed MDX (`@next/mdx` + `gray-matter`) under `content/`

## Routes

| Route | Purpose |
|---|---|
| `/` | Main personal portfolio |
| `/hardware` | Hardware Lab foundation |
| `/hardware/[slug]` | Hardware project case study |
| `/software` | Software Studio foundation |
| `/software/[slug]` | Software project case study |
| `/journal` | MDX Journal index |
| `/journal/[slug]` | MDX Journal article |
| `/playground` | Isolated experimental sandbox |
| `/about` | Personal identity and education |
| `/now` | Current roles and focus |
| `/contact` | Contact and social links |

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Verification Commands

```bash
npm run typecheck
npm run lint
npm run build
npm run start
```

## Content Management & Supabase Integration

- **Read-Only Public Supabase Layer**: `src/lib/supabase-public.ts` uses `@supabase/supabase-js` with ONLY `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (zero service role keys, migrations, or admin routes). When environment variables are absent or a network query fails, pages render verified fallback content from `src/lib/projects.ts` and `src/lib/site.ts`.
- **Cache Tags (`unstable_cache`)**: Tagged with `portfolio:all`, `portfolio:home`, `portfolio:profile`, `portfolio:projects`, `portfolio:hardware`, `portfolio:software`, `portfolio:journal`, `portfolio:trajectory`, `portfolio:achievements`, `portfolio:skills`, `portfolio:now`, `portfolio:playground`, `portfolio:settings`, and `portfolio:<scope>:<slug>`.
- **On-Demand Revalidation (`POST /api/revalidate`)**: Verifies `X-Revalidation-Timestamp` (ISO-8601 or Unix epoch within 300s), `X-Revalidation-Nonce` (anti-replay), and `X-Revalidation-Signature` (`sha256=<hex>` HMAC-SHA256 over `rawBody` using `REVALIDATION_SECRET`), then calls `revalidateTag(tag, { expire: 0 })` and `revalidatePath(path)`.
- **Local Journal Entries**: Add trusted `.mdx` files under `content/journal/<slug>.mdx` with `title`, `description`, `date`, `category`, `tags`, and `published: true`. Database articles render strictly through `SafeArticleRenderer` (validated Tiptap JSON or sanitized Markdown React components).
- **Assets**: Place images under `public/images/`, documents under `public/documents/`, and models under `public/models/`.

## Smoke-Test Checklist

- [ ] Load `/` on desktop and mobile; hero content is immediately visible without a blocking curtain.
- [ ] Open and close `CardNav` via click, touch, `Enter`, `Space`, `Escape`, and outside click; verify focus restoration and internal anchors.
- [ ] Switch `HARDWARE` / `SOFTWARE` in `ProjectWorldToggle` via click and keyboard (`ArrowLeft`, `ArrowRight`, `Home`, `End`); confirm `sessionStorage` persistence and no flicker during rapid switching.
- [ ] Verify `/hardware`, `/software`, `/hardware/[slug]`, `/software/[slug]`, `/journal`, `/playground`, `/about`, `/now`, and `/contact` resolve with zero 404s or console errors.
- [ ] Enable OS reduced motion (`prefers-reduced-motion: reduce`); verify animations degrade gracefully.
- [ ] Check mobile (`375px`), tablet (`768px`), and desktop (`1280px+`) viewports for horizontal overflow or clipping.

## Content Still Needed

- A current CV PDF in `public/documents/` if direct download is desired (the hero CTA currently links to `#contact`).
- Verified source repository URL for `Imagine Cup MVP` and `Printora`.
- Finalized UI designs for Hardware Lab (Phase 5), Software Studio (Phase 6), and Journal (Phase 7).
