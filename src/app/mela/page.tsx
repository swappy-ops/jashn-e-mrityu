'use client';

import { JournalStalls } from '@/components/mela/JournalStalls';
import { BreathNav } from '@/components/navigation/BreathNav';
import { AmbientSoundscape } from '@/components/audio/AmbientSoundscape';

export default function MelaPage() {
  return (
    <>
      <JournalStalls />
      <BreathNav currentSection="mela" onNavigate={(section) => {
        if (section === 'maidan') window.location.href = '/';
        else if (section !== 'mela') window.location.href = `/${section}`;
      }} />
      <AmbientSoundscape />
    </>
  );
}
