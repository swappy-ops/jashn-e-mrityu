'use client';

import { useEffect, useRef } from 'react';
import { mouseRef, useMouseStore } from '@/lib/mouse-store';
import { lerp } from '@/lib/utils';

export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const ringPos = useRef({ x: 0, y: 0 });
  const isActiveRef = useRef(false);

  // Subscribe only to isActive (not x/y) to avoid re-renders on mouse move
  useEffect(() => {
    const unsub = useMouseStore.subscribe((state) => {
      isActiveRef.current = state.isActive;
      if (dotRef.current) {
        dotRef.current.style.display = state.isActive ? 'block' : 'none';
      }
      if (ringRef.current) {
        ringRef.current.style.display = state.isActive ? 'block' : 'none';
      }
    });
    return unsub;
  }, []);

  useEffect(() => {
    const animate = () => {
      const mx = mouseRef.x;
      const my = mouseRef.y;

      // Dot follows instantly
      if (dotRef.current) {
        dotRef.current.style.transform = `translate(${mx - 4}px, ${my - 4}px)`;
      }

      // Ring lags behind
      ringPos.current.x = lerp(ringPos.current.x, mx, 0.08);
      ringPos.current.y = lerp(ringPos.current.y, my, 0.08);
      if (ringRef.current) {
        ringRef.current.style.transform = `translate(${ringPos.current.x - 16}px, ${ringPos.current.y - 16}px)`;
      }

      requestAnimationFrame(animate);
    };
    const id = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <>
      <div
        ref={dotRef}
        className="fixed pointer-events-none z-[9999] mix-blend-difference"
        style={{
          left: 0,
          top: 0,
          width: 8,
          height: 8,
          borderRadius: '50%',
          backgroundColor: '#d4a574',
          display: 'none',
        }}
      />
      <div
        ref={ringRef}
        className="fixed pointer-events-none z-[9998]"
        style={{
          left: 0,
          top: 0,
          width: 32,
          height: 32,
          borderRadius: '50%',
          border: '1px solid rgba(212, 165, 116, 0.3)',
          display: 'none',
        }}
      />
    </>
  );
}
