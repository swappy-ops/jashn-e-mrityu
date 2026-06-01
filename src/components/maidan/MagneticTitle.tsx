'use client';

import { useRef, useState, useEffect } from 'react';
import { mouseRef } from '@/lib/mouse-store';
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
  const offset = useRef({ x: 0, y: 0 });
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

      const dx = mouseRef.x - cx;
      const dy = mouseRef.y - cy;
      const distSq = dx * dx + dy * dy;

      if (distSq < pullRadius * pullRadius) {
        const dist = Math.sqrt(distSq);
        const force = (1 - dist / pullRadius) * pullStrength;
        const tx = (dx / dist) * force;
        const ty = (dy / dist) * force;
        offset.current.x = lerp(offset.current.x, tx, 0.1);
        offset.current.y = lerp(offset.current.y, ty, 0.1);
      } else {
        offset.current.x = lerp(offset.current.x, 0, 0.1);
        offset.current.y = lerp(offset.current.y, 0, 0.1);
      }

      setTransform(`translate(${offset.current.x}px, ${offset.current.y}px)`);
      animationId = requestAnimationFrame(tick);
    };

    animationId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animationId);
  }, [pullRadius, pullStrength]);

  return (
    <div
      ref={ref}
      style={{ transform }}
    >
      {children}
    </div>
  );
}
