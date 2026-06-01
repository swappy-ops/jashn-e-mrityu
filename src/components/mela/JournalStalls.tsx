'use client';

import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import { StallCard } from './StallCard';
import { getReflections } from '@/lib/storage';

interface StallPosition {
  x: number;
  y: number;
  rotation: number;
}

function generatePositions(count: number): StallPosition[] {
  const positions: StallPosition[] = [];
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const radius = 150 + ((i * 7919 + 104729) % 1000) / 1000 * 200;
    positions.push({
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius,
      rotation: (((i * 6271 + 32749) % 1000) / 1000 - 0.5) * 10,
    });
  }
  return positions;
}

export function JournalStalls() {
  const reflections = useMemo(() => getReflections(), []);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [now, setNow] = useState(() => Date.now());
  const canvasRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(interval);
  }, []);

  const positions = useMemo(() => generatePositions(reflections.length), [reflections.length]);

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

  const stalls = useMemo(() => {
    return reflections.map((reflection, i) => {
      const pos = positions[i];
      const age = now - reflection.timestamp;
      const daysOld = age / (1000 * 60 * 60 * 24);
      const brightness = Math.max(0.3, 1 - daysOld / 30);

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
    });
  }, [reflections, positions, now]);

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
          {stalls}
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
