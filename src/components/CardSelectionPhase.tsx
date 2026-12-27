import React, { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { prefersReducedMotion } from '@/lib/motion';
import { playSound } from '@/lib/sound';
import type { Player } from '../types/gameTypes';
import { CardGrid, FaceDownCard, PlayerCard } from './PlayerCard';
import { Screen, type GameActions } from './Screen';

/** Long enough to see your mascot on the other side. */
const FLIP_MS = 450;

interface CardSelectionPhaseProps extends GameActions {
  players: Player[];
  currentPlayer: Player;
  isRefreshing: boolean;
  onCardSelect: (cardIndex: number) => void;
  onRefreshWords: () => void;
}

export const CardSelectionPhase: React.FC<CardSelectionPhaseProps> = ({
  players,
  currentPlayer,
  isRefreshing,
  onCardSelect,
  onRefreshWords,
  ...actions
}) => {
  const [flippedCard, setFlippedCard] = useState<number | null>(null);
  const flipTimer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(flipTimer.current), []);

  const pickCard = (cardIndex: number) => {
    if (flippedCard !== null) return;
    playSound('flip');
    if (prefersReducedMotion()) {
      onCardSelect(cardIndex);
      return;
    }
    setFlippedCard(cardIndex);
    flipTimer.current = setTimeout(() => onCardSelect(cardIndex), FLIP_MS);
  };

  // Only the first player sees the cards being dealt; for everyone after that
  // they are already on the table.
  const isFreshDeal = players.every(p => p.cardIndex < 0);
  useEffect(() => {
    if (isFreshDeal) playSound('deal');
  }, [isFreshDeal]);
  const dealStep = Math.min(35, 200 / players.length);

  return (
    <Screen
      {...actions}
      wide
      tone="butter"
      eyebrow={`${players.indexOf(currentPlayer) + 1} dari ${players.length}`}
      title={`${currentPlayer.name || `Pemain ${currentPlayer.id}`}, pilih kartu`}
      footer={
        <Button variant="outline" onClick={onRefreshWords} disabled={isRefreshing || flippedCard !== null}>
          {isRefreshing ? 'Mengganti kata…' : 'Ganti pasangan kata'}
        </Button>
      }
    >
      <CardGrid count={players.length}>
        {players.map((_, index) => {
          const owner = players.find(p => p.cardIndex === index);
          return owner ? (
            <PlayerCard key={index} player={owner} />
          ) : (
            <FaceDownCard
              key={index}
              number={index + 1}
              playerId={currentPlayer.id}
              isFlipped={flippedCard === index}
              dealDelay={isFreshDeal ? index * dealStep : undefined}
              onSelect={() => pickCard(index)}
              disabled={isRefreshing}
            />
          );
        })}
      </CardGrid>
    </Screen>
  );
};
