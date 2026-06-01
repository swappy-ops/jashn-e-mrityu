'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import * as Tone from 'tone';

export function AmbientSoundscape() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const synthRef = useRef<Tone.PolySynth | null>(null);
  const noiseRef = useRef<Tone.NoiseSynth | null>(null);
  const droneRef = useRef<Tone.Oscillator | null>(null);
  const noteTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const initAudio = useCallback(async () => {
    if (isInitialized) return;
    await Tone.start();

    noiseRef.current = new Tone.NoiseSynth({
      noise: { type: 'brown' },
      envelope: { attack: 2, decay: 1, sustain: 0.5, release: 3 },
    }).toDestination();
    noiseRef.current.volume.value = -25;

    droneRef.current = new Tone.Oscillator({
      type: 'sine',
      frequency: 60,
      volume: -30,
    }).toDestination();

    synthRef.current = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'fatsine' },
      envelope: { attack: 3, decay: 2, sustain: 0.3, release: 4 },
    }).toDestination();
    synthRef.current.volume.value = -20;

    setIsInitialized(true);
  }, [isInitialized]);

  const toggleAudio = useCallback(async () => {
    if (!isInitialized) {
      await initAudio();
    }

    if (isPlaying) {
      noiseRef.current?.triggerRelease();
      droneRef.current?.stop();
      if (noteTimeoutRef.current) clearTimeout(noteTimeoutRef.current);
      setIsPlaying(false);
    } else {
      noiseRef.current?.triggerAttack();
      droneRef.current?.start();

      const notes = ['C2', 'G2', 'C3', 'E3'];
      const playNote = () => {
        if (synthRef.current) {
          const note = notes[Math.floor(Math.random() * notes.length)];
          synthRef.current.triggerAttackRelease(note, '4n', Tone.now() + Math.random() * 5);
        }
        noteTimeoutRef.current = setTimeout(playNote, 8000 + Math.random() * 12000);
      };
      playNote();

      setIsPlaying(true);
    }
  }, [isPlaying, isInitialized, initAudio]);

  useEffect(() => {
    return () => {
      if (noteTimeoutRef.current) clearTimeout(noteTimeoutRef.current);
    };
  }, []);

  return (
    <button
      onClick={toggleAudio}
      className="fixed top-6 right-6 z-40 font-ui text-text-dim text-xs
                 hover:text-amber transition-colors duration-500
                 flex items-center gap-2"
    >
      <span className={`w-2 h-2 rounded-full ${isPlaying ? 'bg-amber/60' : 'bg-text-dim/30'}`} />
      {isPlaying ? 'shor' : 'shaanti'}
    </button>
  );
}
