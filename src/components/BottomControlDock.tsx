import React, { useState } from 'react';
import {
  BowConfig,
  CameraViewMode,
  BOW_PRESETS,
  MARTIAL_RANKS,
  MartialRank,
} from '../types/archery';
import {
  ChevronDown,
  ChevronUp,
  Eye,
  RotateCcw,
  Award,
  SlidersHorizontal,
} from 'lucide-react';

interface BottomControlDockProps {
  currentBow: BowConfig;
  onSelectBow: (bow: BowConfig) => void;
  currentRank: MartialRank;
  onSelectRank: (rank: MartialRank) => void;
  cameraMode: CameraViewMode;
  onSelectCameraMode: (mode: CameraViewMode) => void;
  onResetRound: () => void;
  onResetCurrentStageGate: () => void;
  isCurrentStageGatePassed: boolean;
  isStageGatePassed: (stageId: string) => boolean;
  onOpenStageGate: () => void;
  disabled?: boolean;
}

export const BottomControlDock: React.FC<BottomControlDockProps> = ({
  currentBow,
  onSelectBow,
  currentRank,
  onSelectRank,
  cameraMode,
  onSelectCameraMode,
  onResetRound,
  isStageGatePassed,
  disabled = false,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [showMoreOptions, setShowMoreOptions] = useState(false);

  return (
    <div
      className={`game-control-dock absolute bottom-32 sm:bottom-3 left-1/2 -translate-x-1/2 z-20 w-[94vw] sm:w-auto max-w-[94vw] flex flex-col items-center transition-all duration-200 ${
        disabled
          ? 'opacity-0 translate-y-3 pointer-events-none'
          : 'opacity-100 translate-y-0 pointer-events-auto'
      }`}
    >
      {/* 收合／展開按鈕 */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="flex min-h-10 items-center gap-1 px-3 py-1 mb-1 text-xs font-medium text-amber-200/90 bg-stone-950/80 hover:bg-stone-800 border border-stone-700/70 rounded-t shadow-sm transition-all cursor-pointer whitespace-nowrap"
        aria-label={isCollapsed ? '展開控制欄' : '收起控制欄'}
      >
        {isCollapsed ? (
          <>
            <ChevronUp className="w-3 h-3 text-amber-400" />
            <span>關卡與視角設定</span>
          </>
        ) : (
          <>
            <ChevronDown className="w-3 h-3 text-amber-400" />
            <span>收起設定欄</span>
          </>
        )}
      </button>

      {/* 精簡單列控制欄 */}
      {!isCollapsed && (
        <div className="relative max-w-full max-h-[45vh] overflow-y-auto px-3.5 py-2 bg-stone-950/85 backdrop-blur-xs border border-stone-800/85 rounded-lg shadow-xl text-stone-200">
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {/* 1. 關卡選擇（無鎖定） */}
            <div className="flex items-center gap-1.5">
              <label className="text-[11px] font-medium text-amber-300/90 whitespace-nowrap flex items-center gap-1">
                <Award className="w-3.5 h-3.5 text-amber-400" />
                <span>關卡:</span>
              </label>
              <select
                value={currentRank.id}
                onChange={(e) => {
                  const r = MARTIAL_RANKS.find((x) => x.id === e.target.value);
                  if (r) onSelectRank(r);
                }}
                disabled={disabled}
                className="min-h-10 min-w-0 max-w-full px-2 py-1 text-xs bg-stone-900 border border-stone-700 rounded text-amber-100 hover:border-amber-600 focus:outline-hidden focus:border-amber-500 transition-colors cursor-pointer"
              >
                {MARTIAL_RANKS.map((r) => {
                  const quizDone = isStageGatePassed(r.id);
                  return (
                    <option key={r.id} value={r.id}>
                      {quizDone ? '★ ' : ''}
                      {r.title}
                    </option>
                  );
                })}
              </select>
            </div>

            <span className="hidden sm:inline text-stone-700">|</span>

            {/* 2. 視角切換 */}
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-medium text-amber-300/90 whitespace-nowrap flex items-center gap-1">
                <Eye className="w-3.5 h-3.5 text-cyan-400" />
                <span className="hidden md:inline">視角:</span>
              </span>
              <div className="flex items-center gap-1 bg-stone-900 p-0.5 rounded border border-stone-800">
                <button
                  onClick={() => onSelectCameraMode('first_person')}
                  className={`px-2 py-0.5 text-[11px] font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                    cameraMode === 'first_person'
                      ? 'bg-amber-600 text-white'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  第一人稱
                </button>
                <button
                  onClick={() => onSelectCameraMode('flight_chase')}
                  className={`px-2 py-0.5 text-[11px] font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                    cameraMode === 'flight_chase'
                      ? 'bg-amber-600 text-white'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  追箭視角
                </button>
                <button
                  onClick={() => onSelectCameraMode('target_view')}
                  className={`px-2 py-0.5 text-[11px] font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                    cameraMode === 'target_view'
                      ? 'bg-amber-600 text-white'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  靶心特寫
                </button>
              </div>
            </div>

            <span className="hidden sm:inline text-stone-700">|</span>

            {/* 3. 重新開始 & 更多設定（換弓） */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={onResetRound}
                className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-stone-200 bg-stone-800 hover:bg-stone-700 border border-stone-600 rounded transition-colors cursor-pointer whitespace-nowrap"
                title="重新開始本輪 6 箭"
              >
                <RotateCcw className="w-3 h-3" />
                <span>重玩本輪</span>
              </button>

              <button
                type="button"
                onClick={() => setShowMoreOptions((prev) => !prev)}
                className={`flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded border transition-colors cursor-pointer whitespace-nowrap ${
                  showMoreOptions
                    ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                    : 'bg-stone-900 hover:bg-stone-800 border-stone-700 text-stone-300'
                }`}
                title="更換反曲弓型號"
              >
                <SlidersHorizontal className="w-3 h-3" />
                <span>換弓</span>
              </button>
            </div>
          </div>

          {/* 展開式換弓選項 */}
          {showMoreOptions && (
            <div className="mt-2 pt-2 border-t border-stone-800 flex flex-wrap items-center justify-center gap-2 text-xs">
              <span className="text-amber-300/90 font-medium">選擇反曲弓:</span>
              <select
                value={currentBow.id}
                onChange={(e) => {
                  const b = BOW_PRESETS.find((x) => x.id === e.target.value);
                  if (b) onSelectBow(b);
                }}
                disabled={disabled}
                className="px-2 py-1 text-xs bg-stone-900 border border-stone-700 rounded text-amber-100 hover:border-amber-600 focus:outline-hidden cursor-pointer"
              >
                {BOW_PRESETS.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
