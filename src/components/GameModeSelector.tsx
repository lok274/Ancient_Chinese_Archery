import React, { useEffect, useRef } from 'react';
import { ArrowRight, BookOpen, Target } from 'lucide-react';
import type { GameMode } from '../types/archery';
import { GAME_MODE_LABELS } from '../state/gameMode';

interface GameModeSelectorProps {
  currentMode: GameMode | null;
  onSelect: (mode: GameMode) => void;
  onClose: () => void;
}

export function GameModeSelector({ currentMode, onSelect, onClose }: GameModeSelectorProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    dialogRef.current?.querySelector<HTMLButtonElement>('button')?.focus();
    return () => { if (previousFocus?.isConnected) previousFocus.focus(); };
  }, []);

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="game-mode-title"
      className="fixed inset-0 z-[100] overflow-y-auto bg-slate-950/95 text-slate-100 flex flex-col p-4 sm:p-8"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && currentMode) { event.preventDefault(); onClose(); }
        if (event.key !== 'Tab') return;
        const buttons = dialogRef.current?.querySelectorAll<HTMLButtonElement>('button');
        if (!buttons?.length) return;
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }}
    >
      <div className="w-full max-w-3xl m-auto py-2 sm:py-5">
        <p className="text-sm text-amber-300 mb-2">中華傳統射箭 · 初中體驗版</p>
        <h1 id="game-mode-title" className="text-2xl sm:text-3xl font-bold">選擇遊玩模式</h1>
        <p className="mt-2 sm:mt-3 text-sm text-slate-300 leading-relaxed">先學習再挑戰，或直接練習射箭。兩個模式都是六箭一輪。</p>
        <div className="grid sm:grid-cols-2 gap-3 sm:gap-4 mt-4 sm:mt-6">
          {(['learning', 'practice'] as const).map((mode) => {
            const learning = mode === 'learning';
            const Icon = learning ? BookOpen : Target;
            return (
              <button
                key={mode}
                type="button"
                onClick={() => onSelect(mode)}
                className="text-left rounded-2xl border border-slate-600 bg-slate-900 p-4 sm:p-6 hover:border-amber-300 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300 cursor-pointer"
              >
                <span className="flex sm:flex-col items-center sm:items-start gap-2 sm:gap-3">
                  <Icon className={`w-6 h-6 sm:w-8 sm:h-8 shrink-0 ${learning ? 'text-amber-300' : 'text-cyan-300'}`} />
                  <span className="text-xl font-bold">{GAME_MODE_LABELS[mode]}</span>
                </span>
                <span className="block mt-2 sm:mt-3 text-sm text-slate-200 leading-relaxed">
                  {learning ? '每關答對兩題，解鎖該關射箭。可以邊看提示邊作答。' : '不用先答題，直接選擇關卡射箭，練習瞄準及放箭。'}
                </span>
                <span className="block mt-2 sm:mt-3 text-xs text-slate-400">{learning ? '保留答題進度，下次不用重答' : '六箭計分 · 可以重玩 · 測驗選答'}</span>
                <span className="flex items-center gap-2 mt-3 sm:mt-5 text-sm font-bold text-amber-200">
                  {currentMode === mode ? '繼續本輪' : `進入${GAME_MODE_LABELS[mode]}`}<ArrowRight className="w-4 h-4" />
                </span>
              </button>
            );
          })}
        </div>
        {currentMode && (
          <div className="mt-5 text-sm text-slate-300">
            <p>切換到另一個模式會重新開始本輪；答題進度會保留。</p>
            <button type="button" onClick={onClose} className="mt-3 min-h-11 px-4 rounded-lg border border-slate-600 hover:bg-slate-800 cursor-pointer">返回{GAME_MODE_LABELS[currentMode]}</button>
          </div>
        )}
      </div>
    </div>
  );
}
