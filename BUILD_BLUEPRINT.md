# maut ka mela — Build Blueprint

## Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                    APP SHELL (layout)                    │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌─────────┐ │
│  │ MAIDAN   │  │ AKSHAR   │  │ STAG     │  │ KIRAN   │ │
│  │ (home)   │◄─┤ (A-Z)    │  │ (liminal)│  │ (thread)│ │
│  └──────────┘  └──────────┘  └──────────┘  └─────────┘ │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐              │
│  │ MELA     │  │ BREATH   │  │ AMBIENT  │              │
│  │ (journal)│  │ NAV      │  │ AUDIO    │              │
│  └──────────┘  └──────────┘  └──────────┘              │
│                                                         │
│  ┌───────────────────────────────────────────────────┐  │
│  │  GLOBAL LAYER: CustomCursor | ParticleField       │  │
│  │  HOOKS: useMousePosition | useInactivity          │  │
│  │  STATE: MouseStore | InactivityStore              │  │
│  └───────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

**Key principle:** No traditional routing. Sections are states within a single cognitive field. Navigation is gesture-based, not link-based.

---

## Phase 1: Foundation

### 1.1 Project Setup

```bash
npx create-next-app@latest maut-ka-mela \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --src-dir \
  --no-import-alias
```

**Dependencies:**
```json
{
  "dependencies": {
    "next": "^14.2.0",
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
    "framer-motion": "^11.0.0",
    "tone": "^15.0.0",
    "@anthropic-ai/sdk": "^0.24.0"
  },
  "devDependencies": {
    "typescript": "^5.4.0",
    "@types/react": "^18.3.0",
    "@types/react-dom": "^18.3.0",
    "tailwindcss": "^3.4.0",
    "postcss": "^8.4.0",
    "autoprefixer": "^10.4.0"
  }
}
```

### 1.2 Global Styles (`src/app/globals.css`)

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --bg-primary: #0d0d0b;
  --bg-secondary: #1a1a17;
  --amber: #d4a574;
  --amber-dim: #a07850;
  --blue-grey: #6b7b8d;
  --blue-grey-dim: #4a5a6a;
  --text-primary: #e8e0d4;
  --text-secondary: #9a9088;
  --text-dim: #5a5550;
}

* {
  cursor: none; /* Hide default cursor everywhere */
}

body {
  background: var(--bg-primary);
  color: var(--text-primary);
  font-family: 'Inter', sans-serif;
  overflow-x: hidden;
  min-height: 100vh;
}

/* Font classes */
.font-introspective { font-family: 'JetBrains Mono', monospace; }
.font-declarative { font-family: 'Playfair Display', serif; }
.font-ui { font-family: 'Inter', sans-serif; }

/* Selection color */
::selection {
  background: var(--amber-dim);
  color: var(--bg-primary);
}

/* Scrollbar */
::-webkit-scrollbar { width: 4px; }
::-webkit-scrollbar-track { background: var(--bg-primary); }
::-webkit-scrollbar-thumb { background: var(--text-dim); border-radius: 2px; }
```

### 1.3 Tailwind Config (`tailwind.config.ts`)

```typescript
import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: '#0d0d0b',
          secondary: '#1a1a17',
        },
        amber: {
          DEFAULT: '#d4a574',
          dim: '#a07850',
        },
        'blue-grey': {
          DEFAULT: '#6b7b8d',
          dim: '#4a5a6a',
        },
        text: {
          primary: '#e8e0d4',
          secondary: '#9a9088',
          dim: '#5a5550',
        },
      },
      fontFamily: {
        introspective: ['JetBrains Mono', 'monospace'],
        declarative: ['Playfair Display', 'serif'],
        ui: ['Inter', 'sans-serif'],
      },
      animation: {
        'breathe': 'breathe 4s ease-in-out infinite',
        'linger': 'linger 2s ease-out forwards',
      },
      keyframes: {
        breathe: {
          '0%, 100%': { opacity: '0.7' },
          '50%': { opacity: '1' },
        },
        linger: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
```

### 1.4 Layout (`src/app/layout.tsx`)

```typescript
import type { Metadata } from 'next';
import { Inter, JetBrains_Mono, Playfair_Display } from 'next/font/google';
import { CustomCursor } from '@/components/cursor/CustomCursor';
import { ParticleField } from '@/components/particles/ParticleField';
import { InactivityMonitor } from '@/components/stag/InactivityMonitor';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const jetbrains = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains' });
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair' });

export const metadata: Metadata = {
  title: 'maut ka mela',
  description: 'a cognitive space',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrains.variable} ${playfair.variable}`}>
      <body className="bg-bg-primary min-h-screen">
        <CustomCursor />
        <ParticleField />
        <InactivityMonitor />
        <main>{children}</main>
      </body>
    </html>
  );
}
```

---

## Phase 2: Core Hooks & State

### 2.1 Mouse Position Store (`src/lib/mouse-store.ts`)

```typescript
import { create } from 'zustand';

interface MouseState {
  x: number;
  y: number;
  isActive: boolean;
  setMouse: (x: number, y: number) => void;
  setActive: (active: boolean) => void;
}

export const useMouseStore = create<MouseState>((set) => ({
  x: 0,
  y: 0,
  isActive: false,
  setMouse: (x, y) => set({ x, y, isActive: true }),
  setActive: (active) => set({ isActive: active }),
}));
```

### 2.2 useMousePosition Hook (`src/hooks/useMousePosition.ts`)

```typescript
import { useEffect, useCallback } from 'react';
import { useMouseStore } from '@/lib/mouse-store';
import { throttle } from '@/lib/utils';

export function useMousePosition() {
  const { setMouse, setActive } = useMouseStore();

  const handleMouseMove = useCallback(
    throttle((e: MouseEvent) => {
      setMouse(e.clientX, e.clientY);
    }, 16), // ~60fps
    [setMouse]
  );

  const handleMouseEnter = useCallback(() => setActive(true), [setActive]);
  const handleMouseLeave = useCallback(() => setActive(false), [setActive]);

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseenter', handleMouseEnter);
    window.addEventListener('mouseleave', handleMouseLeave);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseenter', handleMouseEnter);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [handleMouseMove, handleMouseEnter, handleMouseLeave]);
}
```

### 2.3 useInactivity Hook (`src/hooks/useInactivity.ts`)

```typescript
import { useEffect, useRef, useCallback, useState } from 'react';

interface UseInactivityOptions {
  threshold: number; // ms (default: 25000 for Stag)
  onInactive: () => void;
  onActive: () => void;
}

export function useInactivity({
  threshold = 25000,
  onInactive,
  onActive,
}: UseInactivityOptions) {
  const [isInactive, setIsInactive] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const resetTimer = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (isInactive) {
      setIsInactive(false);
      onActive();
    }
    timerRef.current = setTimeout(() => {
      setIsInactive(true);
      onInactive();
    }, threshold);
  }, [threshold, onInactive, onActive, isInactive]);

  useEffect(() => {
    const events = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll'];
    events.forEach((event) => window.addEventListener(event, resetTimer));
    resetTimer(); // Start timer on mount
    return () => {
      events.forEach((event) => window.removeEventListener(event, resetTimer));
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [resetTimer]);

  return isInactive;
}
```

### 2.4 useRepelPhysics Hook (`src/hooks/useRepelPhysics.ts`)

```typescript
import { useRef, useState, useEffect } from 'react';
import { useMouseStore } from '@/lib/mouse-store';

interface RepelOptions {
  radius?: number;    // Repel radius in px (default: 200)
  strength?: number;  // Max displacement in px (default: 50)
  stiffness?: number; // Spring stiffness (default: 0.08)
  damping?: number;   // Spring damping (default: 0.8)
}

interface RepelResult {
  ref: React.RefObject<HTMLDivElement>;
  style: { transform: string };
}

export function useRepelPhysics(options: RepelOptions = {}): RepelResult {
  const { radius = 200, strength = 50, stiffness = 0.08, damping = 0.8 } = options;
  const ref = useRef<HTMLDivElement>(null);
  const { x: mouseX, y: mouseY } = useMouseStore();

  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [velocityX, setVelocityX] = useState(0);
  const [velocityY, setVelocityY] = useState(0);

  useEffect(() => {
    if (!ref.current) return;

    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const dx = centerX - mouseX;
    const dy = centerY - mouseY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < radius && distance > 0) {
      const force = (1 - distance / radius) * strength;
      const targetX = (dx / distance) * force;
      const targetY = (dy / distance) * force;

      setVelocityX((v) => v * damping + (targetX - offsetX) * stiffness);
      setVelocityY((v) => v * damping + (targetY - offsetY) * stiffness);
      setOffsetX((x) => x + velocityX);
      setOffsetY((y) => y + velocityY);
    } else {
      // Spring back to origin
      setVelocityX((v) => v * damping - offsetX * stiffness);
      setVelocityY((v) => v * damping - offsetY * stiffness);
      setOffsetX((x) => x + velocityX);
      setOffsetY((y) => y + velocityY);
    }
  }, [mouseX, mouseY, radius, strength, stiffness, damping, offsetX, offsetY, velocityX, velocityY]);

  return {
    ref,
    style: { transform: `translate(${offsetX}px, ${offsetY}px)` },
  };
}
```

### 2.5 Utility Functions (`src/lib/utils.ts`)

```typescript
export function throttle<T extends (...args: any[]) => any>(
  fn: T,
  limit: number
): T {
  let inThrottle = false;
  return ((...args: any[]) => {
    if (!inThrottle) {
      fn(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  }) as T;
}

export function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * t;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.min(Math.max(val, min), max);
}

export function mapRange(
  value: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number
): number {
  return ((value - inMin) * (outMax - outMin)) / (inMax - inMin) + outMin;
}
```

---

## Phase 3: Global Components

### 3.1 Custom Cursor (`src/components/cursor/CustomCursor.tsx`)

```typescript
'use client';

import { useEffect, useRef, useState } from 'react';
import { useMouseStore } from '@/lib/mouse-store';
import { lerp } from '@/lib/utils';

export function CustomCursor() {
  const { x, y, isActive } = useMouseStore();
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [ringX, setRingX] = useState(0);
  const [ringY, setRingY] = useState(0);

  // Lagging ghost ring (300ms delay via lerp)
  useEffect(() => {
    const animate = () => {
      setRingX((prev) => lerp(prev, x, 0.08));
      setRingY((prev) => lerp(prev, y, 0.08));
      requestAnimationFrame(animate);
    };
    const id = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(id);
  }, [x, y]);

  if (!isActive) return null;

  return (
    <>
      {/* Main dot */}
      <div
        ref={dotRef}
        className="fixed pointer-events-none z-[9999] mix-blend-difference"
        style={{
          left: x - 4,
          top: y - 4,
          width: 8,
          height: 8,
          borderRadius: '50%',
          backgroundColor: '#d4a574',
          transition: 'transform 0.1s ease-out',
        }}
      />
      {/* Ghost ring */}
      <div
        ref={ringRef}
        className="fixed pointer-events-none z-[9998]"
        style={{
          left: ringX - 16,
          top: ringY - 16,
          width: 32,
          height: 32,
          borderRadius: '50%',
          border: '1px solid rgba(212, 165, 116, 0.3)',
          transition: 'width 0.2s, height 0.2s, border-color 0.2s',
        }}
      />
    </>
  );
}
```

### 3.2 Particle Field (`src/components/particles/ParticleField.tsx`)

```typescript
'use client';

import { useEffect, useRef, useCallback } from 'react';
import { useMouseStore } from '@/lib/mouse-store';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
  baseOpacity: number;
  glowRadius: number;
}

const PARTICLE_COUNT = 60;
const AMBER = '212, 165, 116'; // #d4a574
const GLOW_RADIUS = 150;

export function ParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const { x: mouseX, y: mouseY, isActive } = useMouseStore();

  const initParticles = useCallback((width: number, height: number) => {
    const particles: Particle[] = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        size: Math.random() * 2 + 0.5,
        opacity: Math.random() * 0.3 + 0.1,
        baseOpacity: Math.random() * 0.3 + 0.1,
        glowRadius: Math.random() * 20 + 10,
      });
    }
    particlesRef.current = particles;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      if (particlesRef.current.length === 0) {
        initParticles(canvas.width, canvas.height);
      }
    };

    resize();
    window.addEventListener('resize', resize);

    let animationId: number;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particlesRef.current.forEach((p) => {
        // Drift
        p.x += p.vx;
        p.y += p.vy;

        // Wrap around
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        // Mouse proximity glow
        let currentOpacity = p.baseOpacity;
        if (isActive) {
          const dx = p.x - mouseX;
          const dy = p.y - mouseY;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < GLOW_RADIUS) {
            currentOpacity = p.baseOpacity + (1 - dist / GLOW_RADIUS) * 0.7;
          }
        }

        // Draw particle
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${AMBER}, ${currentOpacity})`;
        ctx.fill();

        // Draw thread toward cursor if close
        if (isActive) {
          const dx = mouseX - p.x;
          const dy = mouseY - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < GLOW_RADIUS && dist > 10) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(
              p.x + dx * 0.15,
              p.y + dy * 0.15
            );
            ctx.strokeStyle = `rgba(${AMBER}, ${(1 - dist / GLOW_RADIUS) * 0.15})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      });

      animationId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationId);
    };
  }, [mouseX, mouseY, isActive, initParticles]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ opacity: 0.6 }}
    />
  );
}
```

---

## Phase 4: Poem Data

### 4.1 Poem Data (`src/lib/poem-data.ts`)

```typescript
export interface PoemLine {
  id: number;
  text: string;
  type: 'life' | 'death' | 'liminal';
  section?: 'opening' | 'acrostic' | 'question' | 'closing';
}

export const poemLines: PoemLine[] = [
  { id: 1, text: "maut ka mela band hoke, ikhtala hogaya hai.", type: "death", section: "opening" },
  { id: 2, text: "Maidaan pe ab, mrityu ko sankoch aur zindagi ko santushti puraskaar mei mili hai.", type: "liminal", section: "opening" },
  { id: 3, text: "ikaagrit, mai apna dhyaan karta hu.", type: "life", section: "opening" },
  { id: 4, text: "sochta, mai aaj ka schedule hu.", type: "liminal", section: "opening" },
  { id: 5, text: "maut ke mele se zindagi ka rangmanch chheen liya gaya hai.", type: "death", section: "opening" },
  { id: 6, text: "aakarshit, naya event karta hai.", type: "life", section: "opening" },
  { id: 7, text: "aaj maidan mein sammelan hai.", type: "life", section: "opening" },
  { id: 8, text: "aaj mela apna kaaryakram sampradaanit karta hai.", type: "life", section: "opening" },
  { id: 9, text: "aajao aajao zindagi ki jeet hui hai.", type: "life", section: "opening" },
  { id: 10, text: "maut ki chunauti, ab baandhti nahi hai insaniyat ko.", type: "death", section: "opening" },
  { id: 11, text: "achanak arthi ka bhayanak bhaav chhuppi chetavni nahi, dhaaredaar dhokha nahi, ess elaaj ka faaidamand ghaav hai.", type: "liminal", section: "opening" },
  { id: 12, text: "Ik ijaazat,", type: "liminal", section: "acrostic" },
  { id: 13, text: "Jabardast jokhim,", type: "liminal", section: "acrostic" },
  { id: 14, text: "Kalpanaik kathputliya,", type: "liminal", section: "acrostic" },
  { id: 15, text: "Laashein Maine Nahi", type: "death", section: "acrostic" },
  { id: 16, text: "Option Qyu Reh Sakti.", type: "liminal", section: "acrostic" },
  { id: 17, text: "Tab Ulti,", type: "liminal", section: "acrostic" },
  { id: 18, text: "Vyakti-vyaktiya War,", type: "death", section: "acrostic" },
  { id: 19, text: "Xahir Yun Zehar talaashti hai.", type: "death", section: "acrostic" },
  { id: 20, text: "Agar zindagi aur maut, dono, ek doosre ke opening acts hai, toh uske aage kya hai?", type: "liminal", section: "question" },
  { id: 21, text: "uske aage kaha jaaenge?", type: "liminal", section: "question" },
  { id: 22, text: "kya uske aage soch daiyra bhi chun paaegi?", type: "liminal", section: "question" },
  { id: 23, text: "na prashna, na uttar, na jeevan, na naash, na andhkaar, aur na hi ugta savera, ye sab hai hi kal ka jhamela.", type: "liminal", section: "closing" },
  { id: 24, text: "mai baitha hu aaj, aur pichli baar, dono mei stag.", type: "liminal", section: "closing" },
  { id: 25, text: "ek roshni ki kiran ka intezaar kar, jeeti hui zindagi ke cfl ko sooraj maanlena, kab jaanleva ban lega.", type: "liminal", section: "closing" },
  { id: 26, text: "Tab na hi samay ki zaroorat, aur na hi gaermojoodgi.", type: "liminal", section: "closing" },
  { id: 27, text: "Par kamal ka rangmanch hai, zindagi aur maut ki jugalbandi jeevan aur vinaash ka judna, vikaas aur maut ka shaamil hona aaj ke kaaryakram mei likha hai, kya aaj zindagi ki hi jeet hui hai?", type: "liminal", section: "closing" },
];

export const acrosticLetters = ['I', 'J', 'K', 'L', 'O', 'T', 'V', 'X'];

export const acrosticMapping: Record<string, { line: string; question: string }> = {
  I: { line: "Ik ijaazat,", question: "What permission are you waiting for?" },
  J: { line: "Jabardast jokhim,", question: "What risk feels necessary today?" },
  K: { line: "Kalpanaik kathputliya,", question: "What puppet are you still holding?" },
  L: { line: "Laashein Maine Nahi", question: "What are you refusing to bury?" },
  O: { line: "Option Qyu Reh Sakti.", question: "What choice are you avoiding?" },
  T: { line: "Tab Ulti,", question: "When did you last reverse course?" },
  V: { line: "Vyakti-vyaktiya War,", question: "Who are you fighting that is you?" },
  X: { line: "Xahir Yun Zehar talaashti hai.", question: "What poison have you named medicine?" },
};

export const kiranQuestions = [
  "agar zindagi aur maut dono opening acts hai, toh uske aage kya hai?",
  "kya uske aage soch daiyra bhi chun paaegi?",
  "kab jaanleva ban lega?",
  "kya aaj zindagi ki hi jeet hui hai?",
];

export const stagLines = [
  "mai baitha hu aaj, aur pichli baar, dono mei stag.",
  "ek roshni ki kiran ka intezaar kar",
  "jeeti hui zindagi ke cfl ko sooraj maanlena",
];

export const programmeEvents = [
  { title: "sammelan", subtitle: "aaj maidan mein", type: "life" },
  { title: "kaaryakram", subtitle: "mela sampradaanit karta hai", type: "life" },
  { title: "rangmanch", subtitle: "zindagi ka", type: "life" },
  { title: "sankoch", subtitle: "mrityu ko mila", type: "death" },
  { title: "santushti", subtitle: "zindagi ko mila", type: "life" },
  { title: "ghaav", subtitle: "elaaj ka faaidamand", type: "liminal" },
  { title: "jhamela", subtitle: "kal ka", type: "liminal" },
  { title: "jugalbandi", subtitle: "zindagi aur maut ki", type: "liminal" },
];
```

---

## Phase 5: Maidan (Home)

### 5.1 Page (`src/app/page.tsx`)

```typescript
'use client';

import { ProgrammeBoard } from '@/components/maidan/ProgrammeBoard';
import { RepelText } from '@/components/maidan/RepelText';
import { MagneticTitle } from '@/components/maidan/MagneticTitle';
import { BreathNav } from '@/components/navigation/BreathNav';
import { poemLines } from '@/lib/poem-data';

export default function Home() {
  const openingLines = poemLines.filter((l) => l.section === 'opening');

  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center px-8 py-24">
      {/* Slow-reveal poem lines */}
      <div className="max-w-2xl w-full space-y-6 mb-24">
        {openingLines.slice(0, 5).map((line, i) => (
          <RepelText
            key={line.id}
            text={line.text}
            type={line.type}
            delay={i * 800}
          />
        ))}
      </div>

      {/* Programme Board */}
      <ProgrammeBoard />

      {/* Navigation hints */}
      <BreathNav />
    </section>
  );
}
```

### 5.2 RepelText Component (`src/components/maidan/RepelText.tsx`)

```typescript
'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useRepelPhysics } from '@/hooks/useRepelPhysics';
import { PoemLine } from '@/lib/poem-data';

interface RepelTextProps {
  text: string;
  type: 'life' | 'death' | 'liminal';
  delay?: number;
}

export function RepelText({ text, type, delay = 0 }: RepelTextProps) {
  const [visible, setVisible] = useState(false);
  const { ref, style } = useRepelPhysics({ radius: 200, strength: 50 });

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  const color = type === 'life' ? 'text-amber' : type === 'death' ? 'text-blue-grey' : 'text-text-secondary';
  const fontClass = 'font-introspective';

  return (
    <motion.div
      ref={ref as React.RefObject<HTMLDivElement>}
      style={style}
      initial={{ opacity: 0, y: 8 }}
      animate={visible ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 1.2, ease: [0.25, 0.1, 0.25, 1] }}
      className={`${color} ${fontClass} text-sm md:text-base leading-relaxed`}
    >
      {text}
    </motion.div>
  );
}
```

### 5.3 ProgrammeBoard Component (`src/components/maidan/ProgrammeBoard.tsx`)

```typescript
'use client';

import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useMouseStore } from '@/lib/mouse-store';
import { programmeEvents } from '@/lib/poem-data';
import { mapRange, clamp } from '@/lib/utils';

export function ProgrammeBoard() {
  const boardRef = useRef<HTMLDivElement>(null);
  const { x, y } = useMouseStore();
  const [tiltX, setTiltX] = useState(0);
  const [tiltY, setTiltY] = useState(0);

  // Calculate tilt based on mouse position relative to board center
  const updateTilt = () => {
    if (!boardRef.current) return;
    const rect = boardRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const normalizedX = clamp(mapRange(x, rect.left, rect.right, -1, 1), -1, 1);
    const normalizedY = clamp(mapRange(y, rect.top, rect.bottom, -1, 1), -1, 1);

    setTiltX(normalizedY * 5); // Max 5deg tilt
    setTiltY(normalizedX * -5);
  };

  return (
    <motion.div
      ref={boardRef}
      onMouseMove={updateTilt}
      onMouseLeave={() => { setTiltX(0); setTiltY(0); }}
      style={{
        transform: `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`,
        transition: 'transform 0.3s ease-out',
      }}
      className="w-full max-w-lg bg-bg-secondary/50 backdrop-blur-sm border border-text-dim/20 rounded-sm p-8"
    >
      <h2 className="font-declarative text-amber text-xl mb-6 tracking-wide">
        aaj ka kaaryakram
      </h2>
      <div className="space-y-4">
        {programmeEvents.map((event, i) => (
          <motion.div
            key={event.title}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 + i * 0.15, duration: 0.8 }}
            className="flex items-baseline gap-3"
          >
            <span
              className={`font-declarative text-lg ${
                event.type === 'life' ? 'text-amber' :
                event.type === 'death' ? 'text-blue-grey' :
                'text-text-secondary'
              }`}
            >
              {event.title}
            </span>
            <span className="font-introspective text-text-dim text-xs">
              {event.subtitle}
            </span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
```

### 5.4 MagneticTitle Component (`src/components/maidan/MagneticTitle.tsx`)

```typescript
'use client';

import { useRef, useState, useEffect } from 'react';
import { useMouseStore } from '@/lib/mouse-store';
import { lerp } from '@/lib/utils';

interface MagneticTitleProps {
  children: React.ReactNode;
  pullRadius?: number;
  pullStrength?: number;
}

export function MagneticTitle({
  children,
  pullRadius = 100,
  pullStrength = 20,
}: MagneticTitleProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { x: mouseX, y: mouseY } = useMouseStore();
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);

  useEffect(() => {
    if (!ref.current) return;

    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const dx = mouseX - centerX;
    const dy = mouseY - centerY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < pullRadius) {
      const force = (1 - distance / pullRadius) * pullStrength;
      const targetX = (dx / distance) * force;
      const targetY = (dy / distance) * force;

      setOffsetX((prev) => lerp(prev, targetX, 0.1));
      setOffsetY((prev) => lerp(prev, targetY, 0.1));
    } else {
      setOffsetX((prev) => lerp(prev, 0, 0.1));
      setOffsetY((prev) => lerp(prev, 0, 0.1));
    }
  }, [mouseX, mouseY, pullRadius, pullStrength]);

  return (
    <div
      ref={ref}
      style={{ transform: `translate(${offsetX}px, ${offsetY}px)` }}
      className="transition-transform duration-100"
    >
      {children}
    </div>
  );
}
```

---

## Phase 6: Akshar (A-Z Corridor)

### 6.1 LetterGrid Component (`src/components/akshar/LetterGrid.tsx`)

```typescript
'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LetterDoor } from './LetterDoor';
import { acrosticMapping, acrosticLetters } from '@/lib/poem-data';

const allLetters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export function LetterGrid() {
  const [activeLetter, setActiveLetter] = useState<string | null>(null);

  return (
    <section className="min-h-screen flex flex-col items-center justify-center px-8 py-24">
      <motion.h1
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.5 }}
        className="font-declarative text-amber text-2xl mb-16 tracking-widest"
      >
        akshar
      </motion.h1>

      <div className="grid grid-cols-6 md:grid-cols-9 gap-4 md:gap-6 max-w-3xl">
        {allLetters.map((letter) => {
          const hasContent = acrosticLetters.includes(letter);
          return (
            <LetterDoor
              key={letter}
              letter={letter}
              hasContent={hasContent}
              isActive={activeLetter === letter}
              onClick={() => setActiveLetter(activeLetter === letter ? null : letter)}
              preview={hasContent ? acrosticMapping[letter]?.line : undefined}
            />
          );
        })}
      </div>

      <AnimatePresence>
        {activeLetter && acrosticMapping[activeLetter] && (
          <LetterContent
            letter={activeLetter}
            mapping={acrosticMapping[activeLetter]}
            onClose={() => setActiveLetter(null)}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
```

### 6.2 LetterDoor Component (`src/components/akshar/LetterDoor.tsx`)

```typescript
'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';

interface LetterDoorProps {
  letter: string;
  hasContent: boolean;
  isActive: boolean;
  onClick: () => void;
  preview?: string;
}

export function LetterDoor({ letter, hasContent, isActive, onClick, preview }: LetterDoorProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.button
      onClick={onClick}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
      className={`
        relative w-12 h-12 md:w-16 md:h-16 flex items-center justify-center
        font-declarative text-xl md:text-2xl
        border rounded-sm
        transition-colors duration-500
        ${isActive
          ? 'border-amber text-amber bg-amber/5'
          : hasContent
            ? 'border-text-dim/40 text-text-primary hover:border-amber/50 hover:text-amber'
            : 'border-text-dim/10 text-text-dim hover:border-text-dim/30'
        }
      `}
    >
      {letter}

      {/* Preview tooltip on hover */}
      {isHovered && preview && (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute bottom-full mb-3 left-1/2 -translate-x-1/2
                     bg-bg-secondary border border-text-dim/20 px-3 py-2 rounded-sm
                     font-introspective text-xs text-text-secondary whitespace-nowrap
                     max-w-[200px] truncate"
        >
          {preview}
        </motion.div>
      )}

      {/* Visited mark */}
      {hasContent && (
        <div className="absolute -bottom-1 -right-1 w-2 h-2 rounded-full bg-amber/30" />
      )}
    </motion.button>
  );
}
```

---

## Phase 7: Stag (Liminal State)

### 7.1 StagScreen Component (`src/components/stag/StagScreen.tsx`)

```typescript
'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { stagLines } from '@/lib/poem-data';

interface StagScreenProps {
  isVisible: boolean;
  onExit: () => void;
}

export function StagScreen({ isVisible, onExit }: StagScreenProps) {
  const [currentLineIndex, setCurrentLineIndex] = useState(0);
  const [words, setWords] = useState<string[]>([]);
  const [visibleWordCount, setVisibleWordCount] = useState(0);

  useEffect(() => {
    if (!isVisible) {
      setVisibleWordCount(0);
      return;
    }

    const line = stagLines[currentLineIndex];
    const wordArray = line.split(' ');
    setWords(wordArray);
    setVisibleWordCount(0);

    // Reveal words one at a time (1.2s per word)
    let count = 0;
    const interval = setInterval(() => {
      count++;
      setVisibleWordCount(count);
      if (count >= wordArray.length) clearInterval(interval);
    }, 1200);

    return () => clearInterval(interval);
  }, [isVisible, currentLineIndex]);

  // Cycle to next line after all words shown + pause
  useEffect(() => {
    if (visibleWordCount === words.length && words.length > 0) {
      const timer = setTimeout(() => {
        setCurrentLineIndex((prev) => (prev + 1) % stagLines.length);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [visibleWordCount, words.length]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-bg-primary/60 backdrop-blur-md"
          onMouseMove={onExit}
          onKeyDown={onExit}
          tabIndex={0}
        >
          <div className="max-w-xl px-8 text-center">
            <p className="font-introspective text-text-secondary text-lg leading-loose">
              {words.map((word, i) => (
                <motion.span
                  key={`${currentLineIndex}-${i}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: i < visibleWordCount ? 1 : 0 }}
                  transition={{ duration: 0.8 }}
                  className="inline mr-2"
                >
                  {word}
                </motion.span>
              ))}
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
```

### 7.2 InactivityMonitor Component (`src/components/stag/InactivityMonitor.tsx`)

```typescript
'use client';

import { useState, useCallback } from 'react';
import { useInactivity } from '@/hooks/useInactivity';
import { StagScreen } from './StagScreen';

export function InactivityMonitor() {
  const [showStag, setShowStag] = useState(false);

  const handleInactive = useCallback(() => {
    setShowStag(true);
  }, []);

  const handleActive = useCallback(() => {
    setShowStag(false);
  }, []);

  useInactivity({
    threshold: 25000, // 25 seconds
    onInactive: handleInactive,
    onActive: handleActive,
  });

  return (
    <StagScreen
      isVisible={showStag}
      onExit={handleActive}
    />
  );
}
```

---

## Phase 8: Kiran (Reflection Thread)

### 8.1 KiranReflection Component (`src/components/kiran/KiranReflection.tsx`)

```typescript
'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { kiranQuestions } from '@/lib/poem-data';
import { saveReflection, getReflections, Reflection } from '@/lib/storage';

export function KiranReflection() {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [history, setHistory] = useState<Reflection[]>([]);

  const currentQuestion = kiranQuestions[questionIndex];

  useEffect(() => {
    setHistory(getReflections());
  }, []);

  const handleSubmit = useCallback(() => {
    if (!answer.trim()) return;
    saveReflection(currentQuestion, answer);
    setHistory(getReflections());
    setIsSubmitted(true);

    // Fade to next question after delay
    setTimeout(() => {
      setQuestionIndex((prev) => (prev + 1) % kiranQuestions.length);
      setAnswer('');
      setIsSubmitted(false);
    }, 3000);
  }, [answer, currentQuestion]);

  return (
    <section className="min-h-screen flex flex-col items-center justify-center px-8 py-24">
      <motion.h1
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.5 }}
        className="font-declarative text-amber text-2xl mb-16 tracking-widest"
      >
        kiran
      </motion.h1>

      <AnimatePresence mode="wait">
        <motion.div
          key={questionIndex}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 1.2 }}
          className="max-w-lg w-full text-center"
        >
          {/* Single amber line */}
          <div className="w-24 h-px bg-amber/30 mx-auto mb-12" />

          {/* Question */}
          <p className="font-introspective text-text-secondary text-base mb-8 leading-relaxed">
            {currentQuestion}
          </p>

          {/* Answer area */}
          <motion.div
            animate={isFocused ? { opacity: 1 } : { opacity: 0.4 }}
            className="relative"
          >
            <textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              placeholder="..."
              className="w-full bg-transparent border-b border-text-dim/30 focus:border-amber/50
                         font-introspective text-text-primary text-sm py-3 px-1
                         outline-none resize-none min-h-[80px]
                         placeholder:text-text-dim transition-colors duration-1000"
            />
          </motion.div>

          {/* Submit hint */}
          {answer.trim() && !isSubmitted && (
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              onClick={handleSubmit}
              className="mt-6 font-ui text-text-dim text-xs hover:text-amber transition-colors duration-500"
            >
              chhod do
            </motion.button>
          )}

          {isSubmitted && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-6 font-introspective text-text-dim text-xs"
            >
              sambhal ke rakha hai
            </motion.p>
          )}
        </motion.div>
      </AnimatePresence>

      {/* History timeline */}
      {history.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          className="mt-24 max-w-lg w-full"
        >
          <p className="font-ui text-text-dim text-xs mb-4">purani kiran</p>
          <div className="space-y-3">
            {history.slice(-5).map((r, i) => (
              <div key={r.id} className="flex items-start gap-3">
                <div className="w-1 h-1 rounded-full bg-amber/30 mt-2 flex-shrink-0" />
                <p className="font-introspective text-text-dim text-xs truncate">
                  {r.answer}
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </section>
  );
}
```

---

## Phase 9: Mela (Journal / Spatial Archive)

### 9.1 Storage Layer (`src/lib/storage.ts`)

```typescript
export interface Reflection {
  id: string;
  question: string;
  answer: string;
  timestamp: number;
}

const STORAGE_KEY = 'maut-ka-mela-reflections';

export function saveReflection(question: string, answer: string): Reflection {
  const reflections = getReflections();
  const newReflection: Reflection = {
    id: crypto.randomUUID(),
    question,
    answer,
    timestamp: Date.now(),
  };
  reflections.push(newReflection);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reflections));
  return newReflection;
}

export function getReflections(): Reflection[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function deleteReflection(id: string): void {
  const reflections = getReflections().filter((r) => r.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reflections));
}
```

### 9.2 JournalStalls Component (`src/components/mela/JournalStalls.tsx`)

```typescript
'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { StallCard } from './StallCard';
import { getReflections, Reflection } from '@/lib/storage';

export function JournalStalls() {
  const [reflections, setReflections] = useState<Reflection[]>([]);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const canvasRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setReflections(getReflections());
  }, []);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - offset.x, y: e.clientY - offset.y });
  }, [offset]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging) return;
    setOffset({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  }, [isDragging, dragStart]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Generate scattered positions for stalls
  const getStallPosition = (index: number, total: number) => {
    const angle = (index / total) * Math.PI * 2;
    const radius = 150 + Math.random() * 200;
    return {
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius,
      rotation: (Math.random() - 0.5) * 10,
    };
  };

  return (
    <section className="min-h-screen relative overflow-hidden">
      <motion.h1
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.5 }}
        className="absolute top-24 left-1/2 -translate-x-1/2
                   font-declarative text-amber text-2xl tracking-widest z-10"
      >
        mela
      </motion.h1>

      <div
        ref={canvasRef}
        className="absolute inset-0"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
      >
        <motion.div
          style={{
            x: offset.x,
            y: offset.y,
            position: 'absolute',
            top: '50%',
            left: '50%',
          }}
        >
          {reflections.map((reflection, i) => {
            const pos = getStallPosition(i, reflections.length);
            const age = Date.now() - reflection.timestamp;
            const daysOld = age / (1000 * 60 * 60 * 24);
            const brightness = Math.max(0.3, 1 - daysOld / 30); // Fade over 30 days

            return (
              <motion.div
                key={reflection.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: brightness, scale: 1 }}
                transition={{ delay: i * 0.2, duration: 1.5 }}
                style={{
                  position: 'absolute',
                  left: pos.x,
                  top: pos.y,
                  transform: `rotate(${pos.rotation}deg)`,
                }}
              >
                <StallCard reflection={reflection} />
              </motion.div>
            );
          })}
        </motion.div>
      </div>

      {reflections.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center">
          <p className="font-introspective text-text-dim text-sm">
            abhi koi stall nahi... kiran mei likho
          </p>
        </div>
      )}
    </section>
  );
}
```

### 9.3 StallCard Component (`src/components/mela/StallCard.tsx`)

```typescript
'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Reflection } from '@/lib/storage';

interface StallCardProps {
  reflection: Reflection;
}

export function StallCard({ reflection }: StallCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const date = new Date(reflection.timestamp);
  const dateStr = date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onClick={() => setIsExpanded(!isExpanded)}
      className="relative w-48 p-4 bg-bg-secondary/80 border border-text-dim/20 rounded-sm
                 overflow-hidden group"
      style={{ cursor: 'pointer' }}
    >
      {/* Radial glow following cursor */}
      <div
        className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-700"
        style={{
          background: `radial-gradient(circle 80px at ${mousePos.x}px ${mousePos.y}px, rgba(212, 165, 116, 0.08), transparent)`,
        }}
      />

      {/* Date */}
      <p className="font-ui text-text-dim text-xs mb-2">{dateStr}</p>

      {/* Answer preview */}
      <p className="font-introspective text-text-secondary text-xs leading-relaxed line-clamp-3">
        {reflection.answer}
      </p>

      {/* Expanded view */}
      {isExpanded && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="mt-3 pt-3 border-t border-text-dim/10"
        >
          <p className="font-introspective text-text-dim text-xs mb-2">
            prashna: {reflection.question}
          </p>
          <p className="font-introspective text-text-primary text-sm leading-relaxed">
            {reflection.answer}
          </p>
        </motion.div>
      )}
    </motion.div>
  );
}
```

---

## Phase 10: Navigation & Audio

### 10.1 BreathNav Component (`src/components/navigation/BreathNav.tsx`)

```typescript
'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const sections = [
  { id: 'maidan', label: 'maidan' },
  { id: 'akshar', label: 'akshar' },
  { id: 'kiran', label: 'kiran' },
  { id: 'mela', label: 'mela' },
];

interface BreathNavProps {
  currentSection?: string;
  onNavigate?: (section: string) => void;
}

export function BreathNav({ currentSection = 'maidan', onNavigate }: BreathNavProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-40">
      {/* Trigger dot */}
      <motion.button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-3 h-3 rounded-full bg-amber/40 hover:bg-amber/60 transition-colors duration-500"
        whileHover={{ scale: 1.3 }}
        whileTap={{ scale: 0.9 }}
      />

      {/* Section hints */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.8 }}
            className="absolute bottom-6 left-1/2 -translate-x-1/2
                       flex gap-8 bg-bg-secondary/80 backdrop-blur-sm
                       border border-text-dim/20 rounded-sm px-6 py-3"
          >
            {sections.map((section) => (
              <button
                key={section.id}
                onClick={() => {
                  onNavigate?.(section.id);
                  setIsExpanded(false);
                }}
                className={`font-introspective text-xs transition-colors duration-500
                  ${currentSection === section.id
                    ? 'text-amber'
                    : 'text-text-dim hover:text-text-secondary'
                  }`}
              >
                {section.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
```

### 10.2 AmbientSoundscape Component (`src/components/audio/AmbientSoundscape.tsx`)

```typescript
'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import * as Tone from 'tone';

export function AmbientSoundscape() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const synthRef = useRef<Tone.PolySynth | null>(null);
  const noiseRef = useRef<Tone.NoiseSynth | null>(null);
  const droneRef = useRef<Tone.Oscillator | null>(null);

  const initAudio = useCallback(async () => {
    if (isInitialized) return;
    await Tone.start();

    // Wind-like noise
    noiseRef.current = new Tone.NoiseSynth({
      noise: { type: 'brown' },
      envelope: { attack: 2, decay: 1, sustain: 0.5, release: 3 },
    }).toDestination();
    noiseRef.current.volume.value = -25;

    // Low drone
    droneRef.current = new Tone.Oscillator({
      type: 'sine',
      frequency: 60,
      volume: -30,
    }).toDestination();

    // Ambient pad
    synthRef.current = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'fatsine' },
      envelope: { attack: 3, decay: 2, sustain: 0.3, release: 4 },
    }).toDestination();
    synthRef.current.volume.value = -20;

    setIsInitialized(true);
  }, [isInitialized]);

  const toggleAudio = useCallback(async () => {
    if (!isInitialized) {
      await initAudio();
    }

    if (isPlaying) {
      noiseRef.current?.triggerRelease();
      droneRef.current?.stop();
      setIsPlaying(false);
    } else {
      noiseRef.current?.triggerAttack();
      droneRef.current?.start();

      // Sparse ambient notes
      const notes = ['C2', 'G2', 'C3', 'E3'];
      const playNote = () => {
        if (!isPlaying && synthRef.current) return;
        const note = notes[Math.floor(Math.random() * notes.length)];
        synthRef.current?.triggerAttackRelease(note, '4n', Tone.now() + Math.random() * 5);
        setTimeout(playNote, 8000 + Math.random() * 12000);
      };
      playNote();

      setIsPlaying(true);
    }
  }, [isPlaying, isInitialized, initAudio]);

  return (
    <button
      onClick={toggleAudio}
      className="fixed top-6 right-6 z-40 font-ui text-text-dim text-xs
                 hover:text-amber transition-colors duration-500
                 flex items-center gap-2"
    >
      <span className={`w-2 h-2 rounded-full ${isPlaying ? 'bg-amber/60' : 'bg-text-dim/30'}`} />
      {isPlaying ? 'shor' : 'shaanti'}
    </button>
  );
}
```

---

## Phase 11: Section Pages (Routing)

### 11.1 Akshar Page (`src/app/akshar/page.tsx`)

```typescript
'use client';

import { LetterGrid } from '@/components/akshar/LetterGrid';

export default function AksharPage() {
  return <LetterGrid />;
}
```

### 11.2 Kiran Page (`src/app/kiran/page.tsx`)

```typescript
'use client';

import { KiranReflection } from '@/components/kiran/KiranReflection';

export default function KiranPage() {
  return <KiranReflection />;
}
```

### 11.3 Mela Page (`src/app/mela/page.tsx`)

```typescript
'use client';

import { JournalStalls } from '@/components/mela/JournalStalls';

export default function MelaPage() {
  return <JournalStalls />;
}
```

---

## State Management Summary

```
┌─────────────────────────────────────────────────────┐
│                    Zustand Stores                    │
├─────────────────────────────────────────────────────┤
│ useMouseStore                                        │
│   x: number                                          │
│   y: number                                          │
│   isActive: boolean                                  │
│   setMouse(x, y)                                     │
│   setActive(bool)                                    │
├─────────────────────────────────────────────────────┤
│ useSectionStore (optional, for nav state)            │
│   current: 'maidan' | 'akshar' | 'kiran' | 'mela'   │
│   isTransitioning: boolean                           │
│   navigate(section)                                  │
├─────────────────────────────────────────────────────┤
│ localStorage                                         │
│   maut-ka-mela-reflections: Reflection[]             │
│   akshar-visited: string[] (letters visited)         │
└─────────────────────────────────────────────────────┘
```

---

## Animation Specifications

| Element | Trigger | Duration | Easing | Notes |
|---------|---------|----------|--------|-------|
| Text reveal | Page load / scroll | 1.2s | `[0.25, 0.1, 0.25, 1]` | Opacity 0→1, Y +8→0 |
| Stag entry | 25s inactivity | 2s | ease-out | Full screen fade |
| Stag word reveal | Sequential | 1.2s/word | ease-out | One word at a time |
| Stag exit | Mouse move | 1.5s | ease-in-out | Gentle fade |
| Programme board tilt | Mouse move | 0.3s | ease-out | Max ±5deg |
| Repel physics | Mouse proximity | Continuous | Spring (k=0.08, d=0.8) | 200px radius |
| Magnetic pull | Mouse proximity | Continuous | Lerp (0.1) | 100px radius |
| Cursor ghost ring | Mouse move | Continuous | Lerp (0.08) | 300ms effective delay |
| Letter door open | Click | 0.6s | spring | Scale + opacity |
| Kiran question switch | After answer | 1.2s | ease-out | Y shift + fade |
| Stall appearance | Page load | 1.5s | ease-out | Staggered 0.2s |
| Nav expand | Click | 0.8s | ease-out | Y +8→0 |
| Audio fade in | Toggle on | 2-3s | linear | No abrupt starts |

---

## File Tree (Complete)

```
maut-ka-mela/
├── public/
│   └── favicon.ico
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx                    # Maidan (home)
│   │   ├── globals.css
│   │   ├── akshar/
│   │   │   └── page.tsx
│   │   ├── kiran/
│   │   │   └── page.tsx
│   │   └── mela/
│   │       └── page.tsx
│   ├── components/
│   │   ├── cursor/
│   │   │   └── CustomCursor.tsx
│   │   ├── particles/
│   │   │   └── ParticleField.tsx
│   │   ├── maidan/
│   │   │   ├── ProgrammeBoard.tsx
│   │   │   ├── RepelText.tsx
│   │   │   └── MagneticTitle.tsx
│   │   ├── akshar/
│   │   │   ├── LetterGrid.tsx
│   │   │   └── LetterDoor.tsx
│   │   ├── stag/
│   │   │   ├── StagScreen.tsx
│   │   │   └── InactivityMonitor.tsx
│   │   ├── kiran/
│   │   │   └── KiranReflection.tsx
│   │   ├── mela/
│   │   │   ├── JournalStalls.tsx
│   │   │   └── StallCard.tsx
│   │   ├── audio/
│   │   │   └── AmbientSoundscape.tsx
│   │   └── navigation/
│   │       └── BreathNav.tsx
│   ├── hooks/
│   │   ├── useMousePosition.ts
│   │   ├── useInactivity.ts
│   │   └── useRepelPhysics.ts
│   └── lib/
│       ├── poem-data.ts
│       ├── mouse-store.ts
│       ├── storage.ts
│       └── utils.ts
├── tailwind.config.ts
├── postcss.config.js
├── tsconfig.json
├── package.json
└── next.config.js
```

---

## Build Acceptance Criteria

### Phase 1: Foundation
- [ ] Next.js app boots with dark background (#0d0d0b)
- [ ] Custom cursor visible (amber dot + ghost ring)
- [ ] Particle field renders 60 particles
- [ ] Fonts loaded (Inter, JetBrains Mono, Playfair Display)
- [ ] No white anywhere, no default cursor

### Phase 2: Hooks
- [ ] Mouse position tracked at 60fps
- [ ] Inactivity triggers callback at 25s
- [ ] Repel physics displaces elements within 200px radius
- [ ] Spring physics feel natural (not linear)

### Phase 3: Maidan
- [ ] Poem lines appear with 800ms stagger
- [ ] Text repels from cursor (spring-based)
- [ ] Programme board tilts on mouse move
- [ ] Magnetic titles pull toward cursor within 100px
- [ ] Particles glow near cursor

### Phase 4: Akshar
- [ ] 26 letters displayed in grid
- [ ] 8 acrostic letters visually distinct
- [ ] Hover shows poem line preview
- [ ] Click opens letter content
- [ ] Visited letters get amber mark

### Phase 5: Stag
- [ ] Triggers after 25s inactivity
- [ ] Words appear one at a time (1.2s each)
- [ ] No exit button — mouse move exits
- [ ] Gentle fade in/out (2s)
- [ ] Cycles through 3 stag lines

### Phase 6: Kiran
- [ ] Single question displayed
- [ ] Textarea appears on focus
- [ ] Answer saves to localStorage
- [ ] Fades to next question after 3s
- [ ] History shows last 5 reflections

### Phase 7: Mela
- [ ] Stalls scattered across canvas
- [ ] Drag to explore canvas
- [ ] Radial glow follows cursor on stalls
- [ ] Older stalls are dimmer
- [ ] Click expands full entry

### Phase 8: Audio + Nav
- [ ] BreathNav toggles section hints
- [ ] Audio toggle starts/stops ambient sound
- [ ] Default audio state: off
- [ ] No abrupt audio transitions

---

## Design Rules (Non-Negotiable)

1. **No white backgrounds** — ever
2. **No hero sections** — user is always in the middle
3. **No CTAs** — no "get started", "learn more", etc.
4. **No completion states** — the question is never resolved
5. **No instant changes** — everything lingers, fades, breathes
6. **No carousels** — no snappy animations
7. **Silence is valid** — audio defaults to off
8. **Stillness is intentional** — Stag should feel like a feature, not a bug
9. **Hinglish throughout** — Roman script for Hindi, never translate the poem
10. **Dark-first** — build from #0d0d0b upward, not from white downward
