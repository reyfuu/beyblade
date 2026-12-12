'use client';

import React from 'react';
import { useGameStore } from '@/store/gameStore';
import { MainMenu } from '@/components/ui/MainMenu';
import { BeySelect } from '@/components/ui/BeySelect';
import { TournamentBracket } from '@/components/ui/TournamentBracket';
import { BattleScreen } from '@/components/ui/BattleScreen';

export default function HomePage() {
  const screen = useGameStore((s) => s.screen);

  if (screen === 'menu') return <MainMenu />;
  if (screen === 'select') return <BeySelect />;
  if (screen === 'bracket' || screen === 'champion') return <TournamentBracket />;
  return <BattleScreen />;
}
