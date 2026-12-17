import React from 'react';
import { motion, AnimatePresence, Variants } from 'motion/react';
import { GameMode, MartialRank, TimeOfDayPhase } from '../types/archery';
import { GAME_MODE_LABELS } from '../state/gameMode';
import {
  Trophy,
  BookOpen,
  Volume2,
  VolumeX,
  Sun,
  Sunset,
  Flame,
  Activity,
  Landmark,
  CheckCircle2,
} from 'lucide-react';

interface TopRitualBarProps {
  gameMode: GameMode | null;
  onChangeMode: () => void;
  modeChangeDisabled: boolean;
  currentRank: MartialRank;
  currentArrowIndex: number;
  totalArrows: number;
  shotScores: number[];
  currentTimePhase: TimeOfDayPhase;
  isManualTimeOverride: boolean;
  onCycleTimePhase: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenGuide: () => void;
  mechanicsOverlayEnabled?: boolean;
  onToggleMechanicsOverlay?: () => void;
  gatePassed?: boolean;
  onOpenStageGate?: () => void;
  onOpenHKHeritage?: () => void;
  roundKey?: number;
  isVisible?: boolean;
}

const barContainerVariants: Variants = {
  hidden: {
    y: -64,
    opacity: 0,
  },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      duration: 0.55,
      ease: [0.22, 1, 0.36, 1],
      when: 'beforeChildren',
      staggerChildren: 0.06,
    },
  },
  exit: {
    y: -52,
    opacity: 0,
    transition: {
      duration: 0.35,
    },
  },
};

const ritualItemVariants: Variants = {
  hidden: {
    y: -10,
    opacity: 0,
  },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      duration: 0.4,
      ease: [0.22, 1, 0.36, 1],
    },
  },
  exit: {
    y: -8,
    opacity: 0,
  },
};

export const TopRitualBar: React.FC<TopRitualBarProps> = ({
  gameMode,
  onChangeMode,
  modeChangeDisabled,
  currentRank,
  currentArrowIndex,
  totalArrows,
  shotScores,
  currentTimePhase,
  onCycleTimePhase,
  isMuted,
  onToggleMute,
  onOpenGuide,
  mechanicsOverlayEnabled = false,
  onToggleMechanicsOverlay,
  gatePassed = false,
  onOpenStageGate,
  onOpenHKHeritage,
  roundKey = 0,
  isVisible = true,
}) => {
  const totalScore = shotScores.reduce((sum, s) => sum + s, 0);
  const isGoldenOrSunset = currentTimePhase.progress >= 0.75;
  const isSunrise = currentTimePhase.progress <= 0.15;

  const ritualUnfoldKey = `${currentRank.id}-round-${roundKey}`;

  return (
    <AnimatePresence mode="wait">
      {isVisible && (
        <motion.header
          key={ritualUnfoldKey}
          variants={barContainerVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="absolute top-0 left-0 right-0 z-20 h-[var(--game-header-height)] grid grid-cols-[minmax(0,1fr)_auto] grid-rows-2 items-center gap-x-2 gap-y-1 px-3 py-2 lg:flex lg:gap-4 lg:px-4 bg-slate-950/80 backdrop-blur-md text-amber-50 border-b border-amber-500/35"
        >
          {/* Zone 1: Brand Title with Team China Red-Gold & Olympic 5-Color Bar */}
          <motion.div
            variants={ritualItemVariants}
            className="flex min-w-0 items-center gap-2 lg:shrink-0"
          >
            <div className="flex max-[360px]:hidden items-center gap-0.5" aria-hidden="true">
              <span className="w-1.5 h-3.5 bg-sky-500 rounded-xs" />
              <span className="w-1.5 h-3.5 bg-amber-400 rounded-xs" />
              <span className="w-1.5 h-3.5 bg-slate-200 rounded-xs" />
              <span className="w-1.5 h-3.5 bg-emerald-500 rounded-xs" />
              <span className="w-1.5 h-3.5 bg-red-600 rounded-xs" />
            </div>
            <button
              type="button"
              onClick={onChangeMode}
              disabled={modeChangeDisabled}
              aria-label="切換遊玩模式"
              title={modeChangeDisabled ? '完成本輪六箭並查看結算後，才可切換模式' : '切換遊玩模式'}
              className="flex flex-col items-start justify-center min-w-0 min-h-11 text-left text-cyan-200 hover:text-cyan-100 disabled:text-slate-400 disabled:cursor-not-allowed cursor-pointer"
            >
              <span className="text-sm sm:text-base font-bold tracking-wider text-amber-200 whitespace-nowrap">中華傳統射箭<span className="hidden sm:inline"> · 初中體驗版</span></span>
              {gameMode && <span className={`text-[11px] whitespace-nowrap ${modeChangeDisabled ? '' : 'underline underline-offset-2'}`}>{GAME_MODE_LABELS[gameMode]} · {modeChangeDisabled ? '本輪鎖定' : '切換'}</span>}
            </button>
          </motion.div>

          <motion.div variants={ritualItemVariants} className="flex shrink-0 flex-col items-end gap-0.5 text-xs">
            <div className="flex items-baseline gap-1">
              <span className="text-amber-100">本輪總分</span>
              <span className="font-mono tabular-nums text-base font-bold text-amber-300">{totalScore}</span>
              <span className="text-stone-400">/{totalArrows * 10}</span>
            </div>
            <span className="text-stone-300">第 {Math.min(currentArrowIndex + 1, totalArrows)} 箭／共 {totalArrows} 箭</span>
          </motion.div>

          {/* Zone 2: Clean Unboxed Olympic Match Telemetry */}
          <div className="hidden min-[1800px]:flex items-center gap-4 text-xs">
            {/* Active Olympic Stage & Venue */}
            <motion.div
              variants={ritualItemVariants}
              className="flex items-center gap-1.5 text-stone-200"
            >
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              <span className="font-semibold text-amber-200 whitespace-nowrap">
                {currentRank.title}
              </span>
              <span className="text-stone-500">·</span>
              <span className="text-stone-300 whitespace-nowrap">
                {currentRank.frontierPass} ({currentRank.targetDistance}m)
              </span>
            </motion.div>

            <span className="text-stone-700">|</span>

            {/* Match Session / Lighting Switcher */}
            <motion.div variants={ritualItemVariants} className="relative group">
              <button
                type="button"
                onClick={onCycleTimePhase}
                className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-900/80 hover:bg-slate-800 border border-slate-700/80 transition-colors cursor-pointer whitespace-nowrap"
              >
                {isGoldenOrSunset ? (
                  <Sunset className="w-3.5 h-3.5 text-orange-400" />
                ) : isSunrise ? (
                  <Sunset className="w-3.5 h-3.5 text-rose-300" />
                ) : (
                  <Sun className="w-3.5 h-3.5 text-amber-300" />
                )}
                <span className="text-xs font-medium text-amber-100">
                  {currentTimePhase.shichen} · {currentTimePhase.name}
                </span>
                {isGoldenOrSunset && <Flame className="w-3 h-3 text-orange-400" />}
              </button>
            </motion.div>

            <span className="text-stone-700">|</span>

            {/* 6-Arrow End Progress */}
            <motion.div variants={ritualItemVariants} className="flex items-center gap-1.5">
              <span className="text-stone-400 whitespace-nowrap">箭序:</span>
              <div className="flex items-center gap-1">
                {Array.from({ length: totalArrows }).map((_, i) => {
                  const shot = i < shotScores.length;
                  const isCurrent = i === currentArrowIndex;
                  return (
                    <span
                      key={i}
                      className={`w-2 h-3.5 rounded-xs transition-colors ${
                        shot
                          ? 'bg-amber-400'
                          : isCurrent
                          ? 'bg-red-500 ring-1 ring-amber-300'
                          : 'bg-slate-700'
                      }`}
                      title={`第 ${i + 1} 箭`}
                    />
                  );
                })}
              </div>
            </motion.div>
          </div>

          {/* Zone 3: Scoreboard, Gate Badge (已通過准入 / 未通過准入), Mechanics Overlay Toggle, HK Board & Guide Buttons */}
          <motion.div
            variants={ritualItemVariants}
            className="col-span-2 flex min-w-0 items-center justify-between gap-1 lg:ml-auto lg:justify-end lg:shrink-0"
          >

            {/* Section 5 & 8.1 Gate Status Badge (已通過准入 / 未通過准入) */}
            {onOpenStageGate && (
              <button
                type="button"
                onClick={onOpenStageGate}
                aria-label={gatePassed ? '知識已通關' : '知識挑戰'}
                className={`flex min-h-10 items-center gap-1 px-2 py-1 rounded text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                  gatePassed
                    ? 'bg-emerald-500/20 hover:bg-emerald-500/30 border-emerald-400/60 text-emerald-200'
                    : 'bg-amber-500/20 hover:bg-amber-500/30 border-amber-400/70 text-amber-200'
                }`}
                title={
                  gatePassed
                    ? '已完成本關知識挑戰（點擊可重溫史料）'
                    : gameMode === 'learning'
                    ? '答對本關兩題，解鎖本關射箭'
                    : '本關知識小挑戰（選答 · 邊讀史料邊答題）'
                }
              >
                {gatePassed ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="hidden sm:inline">知識已通關</span>
                    <span className="sm:hidden">測驗</span>
                  </>
                ) : (
                  <>
                    <BookOpen className="w-3.5 h-3.5 text-amber-300" />
                    <span className="hidden sm:inline">知識挑戰</span>
                    <span className="sm:hidden">測驗</span>
                  </>
                )}
              </button>
            )}

            {/* v2 Mechanics Overlay Toggle Icon (力學疊加層) */}
            {onToggleMechanicsOverlay && (
              <button
                type="button"
                onClick={onToggleMechanicsOverlay}
                className={`flex min-h-10 min-w-10 items-center justify-center gap-1 px-2 py-1 rounded text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                  mechanicsOverlayEnabled
                    ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                    : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:text-emerald-300'
                }`}
                title="進階力學"
              >
                <Activity className="w-3.5 h-3.5 text-emerald-400" />
                <span className="hidden md:inline">進階力學</span>
              </button>
            )}

            {/* v2 HK Heritage Panel Quick Trigger */}
            {onOpenHKHeritage && (
              <button
                type="button"
                onClick={onOpenHKHeritage}
                className="flex min-h-10 min-w-10 items-center justify-center gap-1 px-2 py-1 rounded text-xs font-semibold bg-slate-900/80 hover:bg-slate-800 border border-amber-500/40 text-amber-200 transition-colors cursor-pointer whitespace-nowrap"
                title="香港射藝展板"
              >
                <Landmark className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden sm:inline">香港展板</span>
              </button>
            )}

            <button
              onClick={onToggleMute}
              className="min-h-10 min-w-10 flex items-center justify-center text-stone-300 hover:text-amber-300 hover:bg-slate-800/60 rounded transition-colors cursor-pointer"
              title={isMuted ? '開啟音效' : '靜音'}
              aria-label={isMuted ? '開啟音效' : '靜音'}
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4" />}
            </button>

            <button
              onClick={onOpenGuide}
              aria-label="射藝史館"
              className="flex min-h-10 items-center gap-1 px-2.5 py-1 text-xs font-bold text-amber-950 bg-amber-400 hover:bg-amber-300 rounded shadow-sm transition-colors whitespace-nowrap cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-red-800" />
              <span className="hidden sm:inline">射藝史館</span>
              <span className="sm:hidden max-[360px]:hidden">史館</span>
            </button>
          </motion.div>
        </motion.header>
      )}
    </AnimatePresence>
  );
};
