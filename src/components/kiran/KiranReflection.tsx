'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { kiranQuestions } from '@/lib/poem-data';
import { saveReflection, getReflections, Reflection } from '@/lib/storage';

export function KiranReflection() {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [history, setHistory] = useState<Reflection[]>(() => getReflections());

  const currentQuestion = kiranQuestions[questionIndex];

  const handleSubmit = useCallback(() => {
    if (!answer.trim()) return;
    saveReflection(currentQuestion, answer);
    setHistory(getReflections());
    setIsSubmitted(true);

    setTimeout(() => {
      setQuestionIndex((prev) => (prev + 1) % kiranQuestions.length);
      setAnswer('');
      setIsSubmitted(false);
    }, 3000);
  }, [answer, currentQuestion]);

  return (
    <section className="min-h-screen flex flex-col items-center justify-center px-8 py-24">
      <motion.h1
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.5 }}
        className="font-declarative text-amber text-2xl mb-16 tracking-widest"
      >
        kiran
      </motion.h1>

      <AnimatePresence mode="wait">
        <motion.div
          key={questionIndex}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 1.2 }}
          className="max-w-lg w-full text-center"
        >
          <div className="w-24 h-px bg-amber/30 mx-auto mb-12" />

          <p className="font-introspective text-text-secondary text-base mb-8 leading-relaxed">
            {currentQuestion}
          </p>

          <motion.div
            animate={isFocused ? { opacity: 1 } : { opacity: 0.4 }}
            className="relative"
          >
            <textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              placeholder="..."
              className="w-full bg-transparent border-b border-text-dim/30 focus:border-amber/50
                         font-introspective text-text-primary text-sm py-3 px-1
                         outline-none resize-none min-h-[80px]
                         placeholder:text-text-dim transition-colors duration-1000"
            />
          </motion.div>

          {answer.trim() && !isSubmitted && (
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              onClick={handleSubmit}
              className="mt-6 font-ui text-text-dim text-xs hover:text-amber transition-colors duration-500"
            >
              chhod do
            </motion.button>
          )}

          {isSubmitted && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-6 font-introspective text-text-dim text-xs"
            >
              sambhal ke rakha hai
            </motion.p>
          )}
        </motion.div>
      </AnimatePresence>

      {history.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          className="mt-24 max-w-lg w-full"
        >
          <p className="font-ui text-text-dim text-xs mb-4">purani kiran</p>
          <div className="space-y-3">
            {history.slice(-5).map((r) => (
              <div key={r.id} className="flex items-start gap-3">
                <div className="w-1 h-1 rounded-full bg-amber/30 mt-2 flex-shrink-0" />
                <p className="font-introspective text-text-dim text-xs truncate">
                  {r.answer}
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </section>
  );
}
