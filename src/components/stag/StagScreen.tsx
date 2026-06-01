'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { stagLines } from '@/lib/poem-data';

interface StagScreenProps {
  isVisible: boolean;
  onExit: () => void;
}

function StagWords({ lineIndex, onComplete }: { lineIndex: number; onComplete: () => void }) {
  const [wordCount, setWordCount] = useState(0);
  const words = useMemo(() => stagLines[lineIndex].split(' '), [lineIndex]);

  useEffect(() => {
    let count = 0;
    const interval = setInterval(() => {
      count++;
      setWordCount(count);
      if (count >= words.length) clearInterval(interval);
    }, 1200);
    return () => clearInterval(interval);
  }, [words.length]);

  useEffect(() => {
    if (wordCount >= words.length && words.length > 0) {
      const timer = setTimeout(onComplete, 4000);
      return () => clearTimeout(timer);
    }
  }, [wordCount, words.length, onComplete]);

  return (
    <p className="font-introspective text-text-secondary text-lg leading-loose">
      {words.map((word, i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0 }}
          animate={{ opacity: i < wordCount ? 1 : 0 }}
          transition={{ duration: 0.8 }}
          className="inline mr-2"
        >
          {word}
        </motion.span>
      ))}
    </p>
  );
}

export function StagScreen({ isVisible, onExit }: StagScreenProps) {
  const [lineIndex, setLineIndex] = useState(0);

  const handleLineComplete = useCallback(() => {
    setLineIndex((prev) => (prev + 1) % stagLines.length);
  }, []);

  const handleExit = useCallback(() => {
    setLineIndex(0);
    onExit();
  }, [onExit]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="stag-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-bg-primary/60 backdrop-blur-md"
          onMouseMove={handleExit}
          onKeyDown={handleExit}
          tabIndex={0}
        >
          <div className="max-w-xl px-8 text-center">
            <StagWords key={lineIndex} lineIndex={lineIndex} onComplete={handleLineComplete} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
