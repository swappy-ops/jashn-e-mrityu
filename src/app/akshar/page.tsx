'use client';

import { LetterGrid } from '@/components/akshar/LetterGrid';
import { BreathNav } from '@/components/navigation/BreathNav';
import { AmbientSoundscape } from '@/components/audio/AmbientSoundscape';

export default function AksharPage() {
  return (
    <>
      <LetterGrid />
      <BreathNav currentSection="akshar" onNavigate={(section) => {
        if (section === 'maidan') window.location.href = '/';
        else if (section !== 'akshar') window.location.href = `/${section}`;
      }} />
      <AmbientSoundscape />
    </>
  );
}
