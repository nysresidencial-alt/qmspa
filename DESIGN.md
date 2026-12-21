# Quality Maule SpA (`qmspa`) — Design System

## 1. Visual Direction & Modes
- **Home (`/`) — `Persuade` mode:** Formal, trustworthy, high-precision automotive engineering & bodywork workshop in Talca, Chile. Clean white canvas (`#ffffff`) in light mode and deep slate (`#090d12`) in dark mode, anchored by QM Cyan (`#009fe3`) and QM Charcoal (`#2d3139`).
- **Admin (`/admin`) & PWA (`QM Equipo`) — `Operate` mode:** Executive, scan-friendly internal operations console for Reception, Gerencia BI, Damage Assessment, Services, and Team management. Crisp `1px` borders, restrained elevation, `tabular-nums` for all metrics, dates, license plates, and CLP currency.

## 2. Typography
- **Primary Sans:** `Plus Jakarta Sans` (via `next/font/google`, `--font-sans`) with clean system sans fallback.
- **Technical / Data Mono:** `JetBrains Mono` (via `next/font/google`, `--font-mono`) reserved for booking codes, license plates, OT numbers, and tabular financial/oil telemetry.
- **Hierarchy & Weights:**
  - Display Hero: `clamp(2.5rem, 5vw, 4.75rem)`, `font-weight: 800`, `letter-spacing: -0.03em`, `line-height: 1.02`.
  - Section Headings: `clamp(2rem, 4vw, 3.5rem)`, `font-weight: 800`, `letter-spacing: -0.025em`.
  - Admin View Headings: `1.25rem–1.5rem`, `font-weight: 700`, `letter-spacing: -0.015em`.
  - Body: `0.9375rem–1rem`, `line-height: 1.6`, `max-width: 68ch` on prose.
  - Numerals: `font-variant-numeric: tabular-nums` on KPIs, prices, durations, and tables.

## 3. Surface, Border & Radius Scale
- **Radii:**
  - Controls / Inputs / Small Buttons: `10px` (`--radius-sm`)
  - Cards / Panels / Modals: `14px–16px` (`--radius-md`)
  - Primary Pill CTAs / Tab Segmented Controls: `999px` (`--radius-pill`) or `10px` in Admin
- **Borders & Elevation:**
  - Default border: `1px solid var(--line)` (`#e2e8f0` light / `#1e293b` dark)
  - Active/Hover border: `var(--line-strong)` or `#009fe3`
  - Shadows: Soft directional offset (`0 4px 16px -2px rgba(15, 23, 42, 0.06)`), avoiding zero-offset neon halos.

## 4. Motion & Interaction Rules
- **Easing:** `cubic-bezier(0.22, 1, 0.36, 1)` for entrances and state transitions.
- **Durations:** `0.18s–0.25s` for micro-interactions and tab switches; `0.45s–0.55s` for scroll reveals (`distance: 18px`).
- **Preserved Signature Motion:** The interactive Before/After comparison slider in `RecentRepairsSection.tsx` (`getAutoSliderPos` + pointer drag) is preserved as-is.
- **Accessibility:** All Framer Motion primitives (`MotionPrimitives.tsx`) and CSS keyframes respect `prefers-reduced-motion`. Focus rings (`2px solid var(--qm-cyan)`, `outline-offset: 2px`) and `::selection` are themed.

## 5. PWA (`QM Equipo`)
- Manifest scoped to `/admin`, `display: standalone`, network-first SW (`public/sw.js`).
- Mobile bottom navigation limited to at most 5 primary destinations (with an overflow *"Más"* sheet when `super_admin` has 6 views), `44px` minimum touch targets, `env(safe-area-inset-top/bottom)` support, SW update prompt, and offline status banner.
