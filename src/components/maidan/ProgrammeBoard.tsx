'use client';

import { useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { mouseRef } from '@/lib/mouse-store';
import { programmeEvents } from '@/lib/poem-data';
import { mapRange, clamp } from '@/lib/utils';

export function ProgrammeBoard() {
  const boardRef = useRef<HTMLDivElement>(null);
  const tilt = useRef({ x: 0, y: 0 });
  const [transform, setTransform] = useState('perspective(1000px) rotateX(0deg) rotateY(0deg)');

  useEffect(() => {
    let animationId: number;

    const tick = () => {
      if (!boardRef.current) {
        animationId = requestAnimationFrame(tick);
        return;
      }

      const rect = boardRef.current.getBoundingClientRect();
      const nx = clamp(mapRange(mouseRef.x, rect.left, rect.right, -1, 1), -1, 1);
      const ny = clamp(mapRange(mouseRef.y, rect.top, rect.bottom, -1, 1), -1, 1);

      tilt.current.x = ny * 5;
      tilt.current.y = nx * -5;

      setTransform(`perspective(1000px) rotateX(${tilt.current.x}deg) rotateY(${tilt.current.y}deg)`);
      animationId = requestAnimationFrame(tick);
    };

    animationId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animationId);
  }, []);

  return (
    <motion.div
      ref={boardRef}
      style={{ transform, transition: 'transform 0.3s ease-out' }}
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
