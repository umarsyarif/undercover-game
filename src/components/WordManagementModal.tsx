import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { WordService } from '../services/wordService';
import { MAX_WORDS_PER_REQUEST, WordFetchError } from '../types/gameTypes';
import { BottomSheet } from './BottomSheet';
import { Mascot } from './Mascot';
import { Stepper } from './Stepper';

interface WordManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Called once the pool has unplayed words again. */
  onWordsUpdated: () => void;
  /** Opened because a game needs a pair it has not used, rather than from setup. */
  isBlockingGame: boolean;
}

type Step =
  | { name: 'choose' }
  | { name: 'count' }
  | { name: 'loading' }
  | { name: 'error'; message: string }
  | { name: 'partial'; message: string };

export const WordManagementModal: React.FC<WordManagementModalProps> = ({
  isOpen,
  onClose,
  onWordsUpdated,
  isBlockingGame,
}) => {
  const [step, setStep] = useState<Step>({ name: 'choose' });
  const [count, setCount] = useState(5);

  const total = WordService.getTotalWordCount();
  const played = WordService.getPlayedWordCount();

  const close = () => {
    setStep({ name: 'choose' });
    setCount(5);
    onClose();
  };

  const finish = () => {
    close();
    onWordsUpdated();
  };

  const reuseWords = () => {
    WordService.resetAllWords();
    finish();
  };

  const fetchWords = async () => {
    setStep({ name: 'loading' });
    try {
      const newWords = await WordService.fetchNewWords(count);
      const added = WordService.addNewWords(newWords);
      const duplicates = newWords.length - added;

      if (added === 0) {
        setStep({ name: 'error', message: 'Semua kata yang dibuat sudah ada. Coba lagi.' });
      } else if (duplicates > 0) {
        setStep({ name: 'partial', message: `${duplicates} kata sudah ada, ${added} ditambahkan.` });
      } else {
        finish();
      }
    } catch (err) {
      setStep({
        name: 'error',
        message: err instanceof WordFetchError ? err.message : 'Gagal mengambil kata baru.',
      });
    }
  };

  // Also offered when fetching fails, so that a group without internet can play on.
  const reuseButton = played > 0 && (
    <Button variant="outline" onClick={reuseWords}>
      Pakai ulang kata lama
    </Button>
  );

  const countStepper = (
    <div className="flex items-center justify-between gap-3 rounded-2xl border-3 border-ink bg-cream p-4">
      <span className="font-bold leading-tight">Jumlah pasangan</span>
      <Stepper
        label="pasangan kata"
        value={count}
        canDecrease={count > 1}
        canIncrease={count < MAX_WORDS_PER_REQUEST}
        onDecrease={() => setCount(count - 1)}
        onIncrease={() => setCount(count + 1)}
      />
    </div>
  );

  if (step.name === 'loading') {
    // Not dismissible: closing would hide a request that still starts the game.
    // fetchNewWords gives up after 60 seconds.
    return (
      <BottomSheet isOpen={isOpen} title="Mengambil kata…" description="Bisa memakan waktu hingga satu menit.">
        <div role="status" className="flex justify-center pb-4 pt-8">
          <span className="sr-only">Sedang mengambil kata</span>
          <Mascot playerId={8} mood="talking" className="h-28 w-28 animate-hop" />
        </div>
      </BottomSheet>
    );
  }

  if (step.name === 'error') {
    return (
      <BottomSheet
        isOpen={isOpen}
        title="Gagal mengambil kata"
        description={
          <span role="alert" className="text-danger">
            {step.message}
          </span>
        }
        onClose={close}
      >
        <div className="flex flex-col gap-3">
          <Button onClick={fetchWords}>Coba lagi</Button>
          {reuseButton}
        </div>
      </BottomSheet>
    );
  }

  if (step.name === 'partial') {
    return (
      <BottomSheet isOpen={isOpen} title={step.message} onClose={finish}>
        <Button onClick={finish}>Lanjut</Button>
      </BottomSheet>
    );
  }

  // A fresh install has nothing to reuse, so it goes straight to fetching.
  if (total === 0 || step.name === 'count') {
    return (
      <BottomSheet
        isOpen={isOpen}
        title={total === 0 ? 'Belum ada kata' : 'Ambil kata baru'}
        description={total === 0 ? 'Ambil pasangan kata dari AI untuk mulai bermain.' : 'Pasangan kata dibuat oleh AI.'}
        onClose={close}
      >
        {countStepper}
        <Button onClick={fetchWords}>Ambil kata</Button>
      </BottomSheet>
    );
  }

  // The pair being dealt is not marked as played until the game ends, so the
  // counts alone would not explain why there is nothing to change to.
  const isLastPairInPlay = isBlockingGame && played < total;

  return (
    <BottomSheet
      isOpen={isOpen}
      title={
        played === total
          ? 'Semua kata sudah dipakai'
          : isLastPairInPlay
            ? 'Tidak ada pasangan lain'
            : 'Pasangan kata'
      }
      description={
        isLastPairInPlay
          ? 'Pasangan yang tersisa sedang kalian mainkan.'
          : `${played} dari ${total} pasangan sudah dipakai.`
      }
      onClose={close}
    >
      <div className="flex flex-col gap-3">
        <Button onClick={() => setStep({ name: 'count' })}>Ambil kata baru</Button>
        {reuseButton}
      </div>
    </BottomSheet>
  );
};
