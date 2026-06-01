'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LetterDoor } from './LetterDoor';
import { acrosticMapping, acrosticLetters } from '@/lib/poem-data';

const allLetters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

function LetterContent({ letter, mapping, onClose }: { letter: string; mapping: { line: string; question: string }; onClose: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-bg-primary/80 backdrop-blur-md"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
        className="max-w-md mx-8 p-8 bg-bg-secondary border border-text-dim/20 rounded-sm"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="font-declarative text-amber text-4xl mb-4 block">{letter}</span>
        <p className="font-introspective text-text-primary text-sm mb-6 leading-relaxed">{mapping.line}</p>
        <p className="font-introspective text-text-dim text-xs italic">{mapping.question}</p>
      </motion.div>
    </motion.div>
  );
}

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
