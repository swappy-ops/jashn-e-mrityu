'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useRepelPhysics } from '@/hooks/useRepelPhysics';

interface RepelTextProps {
  text: string;
  type: 'life' | 'death' | 'liminal';
  delay?: number;
}

export function RepelText({ text, type, delay = 0 }: RepelTextProps) {
  const [visible, setVisible] = useState(false);
  const { ref, style } = useRepelPhysics({ radius: 200, strength: 50 });

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  const color = type === 'life' ? 'text-amber' : type === 'death' ? 'text-blue-grey' : 'text-text-secondary';
  const fontClass = 'font-introspective';

  return (
    <motion.div
      ref={ref as React.RefObject<HTMLDivElement>}
      style={style}
      initial={{ opacity: 0, y: 8 }}
      animate={visible ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 1.2, ease: [0.25, 0.1, 0.25, 1] }}
      className={`${color} ${fontClass} text-sm md:text-base leading-relaxed`}
    >
      {text}
    </motion.div>
  );
}
