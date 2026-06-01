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

      {hasContent && (
        <div className="absolute -bottom-1 -right-1 w-2 h-2 rounded-full bg-amber/30" />
      )}
    </motion.button>
  );
}
