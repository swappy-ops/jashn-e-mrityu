import type { Metadata } from 'next';
import { Inter, JetBrains_Mono, Playfair_Display } from 'next/font/google';
import { CustomCursor } from '@/components/cursor/CustomCursor';
import { ParticleField } from '@/components/particles/ParticleField';
import { InactivityMonitor } from '@/components/stag/InactivityMonitor';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const jetbrains = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains' });
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair' });

export const metadata: Metadata = {
  title: 'maut ka mela',
  description: 'a cognitive space',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrains.variable} ${playfair.variable}`}>
      <body className="bg-bg-primary min-h-screen">
        <CustomCursor />
        <ParticleField />
        <InactivityMonitor />
        <main>{children}</main>
      </body>
    </html>
  );
}
