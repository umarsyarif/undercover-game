import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { playSound, setSoundOn, useIsSoundOn } from '@/lib/sound';

export const SoundToggle: React.FC = () => {
  const isOn = useIsSoundOn();
  const Icon = isOn ? Volume2 : VolumeX;

  const toggle = () => {
    setSoundOn(!isOn);
    playSound('pick'); // Silent when it was just switched off.
  };

  return (
    <Button variant="outline" size="sm" onClick={toggle} className="self-start rounded-full">
      <Icon aria-hidden className="h-5 w-5" />
      {isOn ? 'Suara nyala' : 'Suara mati'}
    </Button>
  );
};
