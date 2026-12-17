import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { MartialRank, ShotResult } from '../types/archery';

interface BullseyeCalligraphyEffectProps {
  isActive: boolean;
  shotResult: ShotResult | null;
  currentRank: MartialRank;
  bullseyeCount: number;
  arrowIndex: number;
}

export const BullseyeCalligraphyEffect: React.FC<BullseyeCalligraphyEffectProps> = ({
  isActive,
  shotResult,
  bullseyeCount,
  arrowIndex,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [replayCount, setReplayCount] = useState(0);
  const [manualPreview, setManualPreview] = useState(false);

  useEffect(() => {
    const replay = () => {
      setManualPreview(true);
      setReplayCount((count) => count + 1);
    };
    window.addEventListener('replay-bullseye-calligraphy', replay);
    return () => window.removeEventListener('replay-bullseye-calligraphy', replay);
  }, []);

  useEffect(() => {
    if (!isActive) setManualPreview(false);
    if (!isActive || !shotResult || (shotResult.score !== 10 && !manualPreview)) {
      setIsVisible(false);
      return;
    }
    setIsVisible(true);
    const timeout = window.setTimeout(() => setIsVisible(false), 1600);
    return () => window.clearTimeout(timeout);
  }, [isActive, shotResult, manualPreview, replayCount]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key={`${arrowIndex}-${replayCount}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="game-bullseye-effect pointer-events-none fixed left-3 sm:left-4 top-[calc(var(--game-hud-top)_+_112px)] z-20 max-w-[45vw] rounded-lg border border-amber-500/50 bg-stone-950/75 px-4 py-3 text-amber-200 shadow-lg"
          aria-hidden="true"
        >
          <div className="text-lg font-bold" style={{ fontFamily: "'Ma Shan Zheng', 'Noto Serif TC', serif" }}>正中靶心！</div>
          <div className="mt-1 text-xs text-amber-100">第 {arrowIndex} 箭 · 本輪 {bullseyeCount} 次滿環</div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
