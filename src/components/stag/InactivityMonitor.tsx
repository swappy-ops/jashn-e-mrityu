'use client';

import { useState, useCallback } from 'react';
import { useInactivity } from '@/hooks/useInactivity';
import { StagScreen } from './StagScreen';

export function InactivityMonitor() {
  const [showStag, setShowStag] = useState(false);

  const handleInactive = useCallback(() => {
    setShowStag(true);
  }, []);

  const handleActive = useCallback(() => {
    setShowStag(false);
  }, []);

  useInactivity({
    threshold: 25000,
    onInactive: handleInactive,
    onActive: handleActive,
  });

  return (
    <StagScreen
      isVisible={showStag}
      onExit={handleActive}
    />
  );
}
