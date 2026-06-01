'use client';

import { KiranReflection } from '@/components/kiran/KiranReflection';
import { BreathNav } from '@/components/navigation/BreathNav';
import { AmbientSoundscape } from '@/components/audio/AmbientSoundscape';

export default function KiranPage() {
  return (
    <>
      <KiranReflection />
      <BreathNav currentSection="kiran" onNavigate={(section) => {
        if (section === 'maidan') window.location.href = '/';
        else if (section !== 'kiran') window.location.href = `/${section}`;
      }} />
      <AmbientSoundscape />
    </>
  );
}
