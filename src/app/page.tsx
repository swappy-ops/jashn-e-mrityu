'use client';

import { useMousePosition } from '@/hooks/useMousePosition';
import { ProgrammeBoard } from '@/components/maidan/ProgrammeBoard';
import { RepelText } from '@/components/maidan/RepelText';
import { BreathNav } from '@/components/navigation/BreathNav';
import { AmbientSoundscape } from '@/components/audio/AmbientSoundscape';
import { poemLines } from '@/lib/poem-data';

export default function Home() {
  useMousePosition();

  const openingLines = poemLines.filter((l) => l.section === 'opening');

  // Group into stanzas by blank-line breaks in original poem
  const stanzaBreaks = [3, 7, 12, 19, 21, 27]; // line counts per stanza
  const stanzas: typeof openingLines[] = [];
  let idx = 0;
  for (const count of stanzaBreaks) {
    stanzas.push(openingLines.slice(idx, idx + count));
    idx += count;
  }

  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center px-8 py-24">
      <div className="max-w-2xl w-full space-y-12 mb-24">
        {stanzas.map((stanza, si) => (
          <div key={si} className="space-y-2">
            {stanza.map((line, i) => (
              <RepelText
                key={line.id}
                text={line.text}
                type={line.type}
                delay={si * 2000 + i * 400}
              />
            ))}
          </div>
        ))}
      </div>

      <ProgrammeBoard />

      <BreathNav currentSection="maidan" onNavigate={(section) => {
        if (section !== 'maidan') window.location.href = `/${section}`;
      }} />

      <AmbientSoundscape />
    </section>
  );
}
