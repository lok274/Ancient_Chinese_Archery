import type { GameMode, GameState } from '../types/archery';

export const GAME_MODE_LABELS: Record<GameMode, string> = {
  learning: '學習挑戰',
  practice: '自由練習',
};

export function canShootInMode(mode: GameMode | null, stagePassed: boolean): boolean {
  return mode === 'practice' || (mode === 'learning' && stagePassed);
}

export function isShotInProgress(state: GameState): boolean {
  return ['drawing', 'aiming', 'released', 'flight'].includes(state);
}

export function canChangeGameMode(mode: GameMode | null, state: GameState): boolean {
  return mode === null ? state === 'idle' : state === 'round_end';
}
