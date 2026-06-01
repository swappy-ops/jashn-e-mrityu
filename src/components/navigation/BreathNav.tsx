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
      <motion.button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-3 h-3 rounded-full bg-amber/40 hover:bg-amber/60 transition-colors duration-500"
        whileHover={{ scale: 1.3 }}
        whileTap={{ scale: 0.9 }}
      />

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
