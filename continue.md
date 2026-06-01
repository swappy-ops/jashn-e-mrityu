# maut-ka-mela — Continuation State

## Current Status: BUILD COMPLETE — LINT CLEAN — ALL PHASES DONE

```
npm run build  →  PASS  (Next.js 16.2.6, Turbopack, TypeScript clean, 4 routes static)
npm run lint   →  PASS  (0 errors, 0 warnings)
npm run dev    →  http://localhost:3000
```

---

## Project Structure (28 source files, ~1,800 lines)

```
src/
├── app/
│   ├── globals.css           Tailwind v4 @theme, utopia palette, custom fonts
│   ├── layout.tsx            Root: fonts, CustomCursor, ParticleField, InactivityMonitor
│   ├── page.tsx              Maidan: full poem stanzas + ProgrammeBoard + BreathNav
│   ├── akshar/page.tsx       LetterGrid + BreathNav
│   ├── kiran/page.tsx        KiranReflection + BreathNav
│   └── mela/page.tsx         JournalStalls + BreathNav
├── components/
│   ├── akshar/LetterGrid.tsx   A-Z acrostic grid, LetterContent inner component
│   ├── akshar/LetterDoor.tsx   Door animation per acrostic letter
│   ├── audio/AmbientSoundscape.tsx  Tone.js generative: Synth + FM + Noise
│   ├── cursor/CustomCursor.tsx Dot+ring, DOM-direct via rAF, no React re-render
│   ├── kiran/KiranReflection.tsx  Q&A flow, localStorage persistence
│   ├── maidan/
│   │   ├── MagneticTitle.tsx   Mouse-repelling title (rAF + mouseRef)
│   │   ├── ProgrammeBoard.tsx  Schedule board with 3D tilt effect
│   │   └── RepelText.tsx       Per-line fade-up + repel physics
│   ├── mela/
│   │   ├── JournalStalls.tsx   Canvas with deterministic stall positions
│   │   └── StallCard.tsx       Reflection card display
│   ├── navigation/BreathNav.tsx  Section nav: Maidan, Akshar, Kiran, Mela
│   ├── particles/ParticleField.tsx  Canvas particles, mouse-reactive
│   └── stag/
│       ├── InactivityMonitor.tsx  Triggers StagScreen after 25s idle
│       └── StagScreen.tsx       Word-by-word reveal, key-based reset pattern
├── hooks/
│   ├── useInactivity.ts       Idle detection (mousemove/mousedown/keydown/etc)
│   ├── useMousePosition.ts    Writes to shared mouseRef, no re-renders
│   └── useRepelPhysics.ts     Spring-damper physics per axis via refs
└── lib/
    ├── mouse-store.ts          Zustand store — isActive only (x/y via mouseRef)
    ├── poem-data.ts            65 lines, acrostic mapping (I/J/K/L/O/T/V/X), programme events
    ├── storage.ts              localStorage CRUD for reflection entries
    └── utils.ts                throttle, lerp, clamp, mapRange
```

---

## Routes

| Path | Component | Description |
|------|-----------|-------------|
| `/` | Maidan | Poem stanzas + ProgrammeBoard + BreathNav |
| `/akshar` | LetterGrid | Acrostic letter selection |
| `/kiran` | KiranReflection | Q&A journaling |
| `/mela` | JournalStalls | Spatial archive of reflections |

Navigation: `BreathNav` component with `window.location.href` (no Next.js router).

---

## Key Design Decisions

- **No router**: Sections are separate pages, nav uses `window.location.href`
- **Mouse performance**: `mouseRef` pattern — rAF loops read ref directly, no React re-render on mouse move
- **Physics**: `useRepelPhysics` uses spring-damper with `useRef` for velocity (not useState)
- **Audio**: Tone.js `Synth` + `FM` + `Noise` with recursive `playNote` — starts on first user interaction
- **Persistence**: localStorage for reflections (written in Kiran, read in Mela)
- **Poem data**: 65 individual lines with `type` (life/death/liminal) and `section` (opening/acrostic/question/closing)
- **Stall positions**: Deterministic (prime-multiplier pseudo-random) — no `Math.random` in render
- **StagScreen**: Key-based reset pattern — `StagWords` subcomponent remounts on line change, no setState in effect

---

## Phase Completion

| Phase | Description | Status |
|-------|-------------|--------|
| 1 | Project scaffold, Tailwind v4 @theme, fonts, layout | ✅ |
| 2 | Core hooks (useMousePosition, useInactivity, useRepelPhysics) + utils | ✅ |
| 3 | Global components (CustomCursor, ParticleField) | ✅ |
| 4 | Poem data (poem-data.ts) with types | ✅ |
| 5 | Maidan (RepelText, ProgrammeBoard, MagneticTitle) + home page | ✅ |
| 6 | Akshar (LetterGrid, LetterDoor) + page | ✅ |
| 7 | Stag (StagScreen, InactivityMonitor) | ✅ |
| 8 | Kiran (KiranReflection) + page | ✅ |
| 9 | Mela (JournalStalls, StallCard), storage layer + page | ✅ |
| 10 | Navigation (BreathNav) + Audio (AmbientSoundscape) | ✅ |
| 11 | Build verification + lint cleanup | ✅ |

---

## Commands

```bash
npm run dev       # Dev server → http://localhost:3000
npm run build     # Production build (static export)
npm run lint      # ESLint (React 19 purity rules)
```

---

## Context for Next Session

1. All 11 phases complete. No known bugs.
2. Poem data in `src/lib/poem-data.ts` — 65 lines, easily extensible.
3. Mouse performance optimization already applied (mouseRef pattern).
4. React 19 purity rules satisfied (no setState in effects, no impure calls in render).
5. Next.js 16.2.6 — Turbopack enabled by default, Tailwind v4 via @theme in CSS.
6. No testing framework set up yet.
7. No deployment configuration.
