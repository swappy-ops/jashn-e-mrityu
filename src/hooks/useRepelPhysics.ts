'use client';

import { useRef, useState, useEffect } from 'react';
import { mouseRef } from '@/lib/mouse-store';

interface RepelOptions {
  radius?: number;
  strength?: number;
  stiffness?: number;
  damping?: number;
}

interface RepelResult {
  ref: React.RefObject<HTMLDivElement | null>;
  style: { transform: string };
}

export function useRepelPhysics(options: RepelOptions = {}): RepelResult {
  const { radius = 200, strength = 50, stiffness = 0.08, damping = 0.8 } = options;
  const ref = useRef<HTMLDivElement>(null);
  const offset = useRef({ x: 0, y: 0 });
  const velocity = useRef({ x: 0, y: 0 });
  const [transform, setTransform] = useState('translate(0px, 0px)');

  useEffect(() => {
    let animationId: number;

    const tick = () => {
      if (!ref.current) {
        animationId = requestAnimationFrame(tick);
        return;
      }

      const rect = ref.current.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      const dx = cx - mouseRef.x;
      const dy = cy - mouseRef.y;
      const distSq = dx * dx + dy * dy;

      let tvx: number;
      let tvy: number;

      if (distSq < radius * radius && distSq > 0) {
        const dist = Math.sqrt(distSq);
        const force = (1 - dist / radius) * strength;
        const tx = (dx / dist) * force;
        const ty = (dy / dist) * force;
        tvx = velocity.current.x * damping + (tx - offset.current.x) * stiffness;
        tvy = velocity.current.y * damping + (ty - offset.current.y) * stiffness;
      } else {
        tvx = velocity.current.x * damping - offset.current.x * stiffness;
        tvy = velocity.current.y * damping - offset.current.y * stiffness;
      }

      velocity.current.x = tvx;
      velocity.current.y = tvy;
      offset.current.x += tvx;
      offset.current.y += tvy;

      setTransform(`translate(${offset.current.x}px, ${offset.current.y}px)`);
      animationId = requestAnimationFrame(tick);
    };

    animationId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animationId);
  }, [radius, strength, stiffness, damping]);

  return { ref: ref as React.RefObject<HTMLDivElement | null>, style: { transform } };
}
