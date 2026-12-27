import React from 'react';
import { Button } from '@/components/ui/button';
import type { PlayerRole } from '../types/gameTypes';
import { BottomSheet } from './BottomSheet';
import { Mascot, type MascotMood } from './Mascot';
import { RoleBadge } from './RoleBadge';
import { SoundToggle } from './SoundToggle';

const STEPS: { title: string; text: string; mood: MascotMood }[] = [
  { title: '1. Lihat kata', text: 'Setiap pemain mengambil kartu dan melihat kata rahasianya diam-diam.', mood: 'covering' },
  { title: '2. Beri petunjuk', text: 'Bergantian memberi petunjuk tanpa menyebut katamu.', mood: 'talking' },
  { title: '3. Voting', text: 'Hitungan ketiga, tunjuk siapa yang paling mencurigakan.', mood: 'neutral' },
];

// Keep in step with GameLogic.checkWinConditions.
const WINS: { role: PlayerRole; text: string }[] = [
  { role: 'civilian', text: 'Menang jika semua Undercover dan Mr. White keluar.' },
  { role: 'undercover', text: 'Dapat kata yang mirip. Menang jika bertahan sampai Civilian tinggal satu.' },
  {
    role: 'mrwhite',
    text: 'Tidak dapat kata. Menang jika menebak kata Civilian saat dikeluarkan, atau bertahan sampai akhir tanpa Undercover tersisa.',
  },
];

export const RulesSheet: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => (
  <BottomSheet isOpen={isOpen} title="Cara main" onClose={onClose}>
    <ol className="flex flex-col gap-3">
      {STEPS.map((step, index) => (
        <li key={step.title} className="flex items-center gap-4 rounded-2xl border-3 border-ink bg-cream p-4">
          <Mascot playerId={index + 1} mood={step.mood} className="h-14 w-14" />
          <div>
            <h3 className="font-bold">{step.title}</h3>
            <p className="text-base font-medium leading-snug text-ink-muted">{step.text}</p>
          </div>
        </li>
      ))}
    </ol>
    <h3 className="font-display text-xl font-extrabold">Peran dan cara menang</h3>
    <ul className="flex flex-col gap-4">
      {WINS.map(({ role, text }) => (
        <li key={role} className="flex flex-col items-start gap-2">
          <RoleBadge role={role} />
          <p className="text-base font-medium leading-snug">{text}</p>
        </li>
      ))}
    </ul>
    {/* Within reach during a game too. */}
    <SoundToggle />
    <Button onClick={onClose}>Mengerti</Button>
  </BottomSheet>
);
