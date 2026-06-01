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
      <div
        className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-700"
        style={{
          background: `radial-gradient(circle 80px at ${mousePos.x}px ${mousePos.y}px, rgba(212, 165, 116, 0.08), transparent)`,
        }}
      />

      <p className="font-ui text-text-dim text-xs mb-2">{dateStr}</p>

      <p className="font-introspective text-text-secondary text-xs leading-relaxed line-clamp-3">
        {reflection.answer}
      </p>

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
