import { create } from 'zustand';

interface MouseState {
  x: number;
  y: number;
  isActive: boolean;
  setMouse: (x: number, y: number) => void;
  setActive: (active: boolean) => void;
}

// Ref-based hot path for animation loops (no React re-renders)
export const mouseRef = { x: 0, y: 0, isActive: false };

export const useMouseStore = create<MouseState>((set) => ({
  x: 0,
  y: 0,
  isActive: false,
  setMouse: (x, y) => {
    mouseRef.x = x;
    mouseRef.y = y;
    mouseRef.isActive = true;
    set({ x, y, isActive: true });
  },
  setActive: (active) => {
    mouseRef.isActive = active;
    set({ isActive: active });
  },
}));
