import React, { useMemo, useState } from 'react';
import {
  WindState,
  GameState,
  MartialRank,
  BowConfig,
  CameraViewMode,
  ReticlePosition,
  MARTIAL_RANKS,
  BOW_PRESETS,
} from '../types/archery';
import { BallisticsEngine } from '../physics/BallisticsEngine';
import {
  Wind,
  ArrowUpCircle,
  Crosshair,
  ChevronDown,
  ChevronUp,
  Sparkles,
} from 'lucide-react';

interface AimReticleHUDProps {
  cameraMode?: CameraViewMode;
  reticlePosition?: ReticlePosition | null;
  gameState: GameState;
  drawTension: number;
  staminaPercent: number;
  isFatigued: boolean;
  breathSeconds: number;
  isDeepBreath?: boolean;
  windState: WindState;
  currentRank?: MartialRank;
  currentBow?: BowConfig;
  aimOffsetCm?: { x: number; y: number };
  thumbAngleDeg?: number;
  gatePassed?: boolean;
  canShoot: boolean;
  onOpenStageGate?: () => void;
  onActionClick?: () => void;
}

export const AimReticleHUD: React.FC<AimReticleHUDProps> = ({
  cameraMode = 'first_person',
  reticlePosition = null,
  gameState,
  drawTension,
  staminaPercent,
  isFatigued,
  breathSeconds,
  isDeepBreath = false,
  windState,
  currentRank = MARTIAL_RANKS[0],
  currentBow = BOW_PRESETS[0],
  aimOffsetCm = { x: 0, y: 0 },
  thumbAngleDeg = 14,
  onActionClick,
  canShoot,
}) => {
  // 預設開啟精簡模式，隱藏進階 cm 數值，讓初中生專注在直覺瞄準
  const [showAdvancedStats, setShowAdvancedStats] = useState<boolean>(false);

  const isDrawing = gameState === 'drawing' || gameState === 'aiming';
  const isOptimalZone = isDrawing && !isFatigued && drawTension >= 0.85;
  const isTargetView = cameraMode === 'target_view';
  const reticleVisible = canShoot && (!isTargetView || reticlePosition?.visible === true);
  const offscreenHint = isTargetView && reticlePosition && !reticlePosition.visible
    ? reticlePosition.x < 0
      ? '瞄準點在畫面左邊，向右拖動返回'
      : reticlePosition.x > 1
      ? '瞄準點在畫面右邊，向左拖動返回'
      : reticlePosition.y < 0
      ? '瞄準點在畫面上方，向下拖動返回'
      : reticlePosition.y > 1
      ? '瞄準點在畫面下方，向上拖動返回'
      : '瞄準點在畫面外，請轉回第一身調整'
    : null;

  // Deterministic Windage Calculation (保留用於準星輔助點與方向提示)
  const windage = useMemo(() => {
    return BallisticsEngine.calculateWindage(
      windState,
      currentRank.targetDistance,
      currentRank.targetRadius,
      currentBow,
      1.0,
      thumbAngleDeg
    );
  }, [windState, currentRank.targetDistance, currentRank.targetRadius, currentBow, thumbAngleDeg]);

  const horizontalAimErrorCm = aimOffsetCm.x - windage.requiredAimXCm;
  const isWindageAligned = Math.abs(horizontalAimErrorCm) <= 9.0;

  // 簡化風力分級描述（初中生易懂）
  const windLevelLabel =
    windState.speed < 0.8
      ? '幾乎無風'
      : windState.speed < 2.0
      ? '輕微側風'
      : windState.speed < 3.4
      ? '中等側風'
      : '較強陣風';

  // 直覺瞄準方向提示
  const simpleAimHint =
    isWindageAligned && Math.abs(windage.requiredAimXCm) < 3.5
      ? '直接瞄準靶心即可'
      : isWindageAligned
      ? '✓ 瞄準位置剛好，可以放箭！'
      : horizontalAimErrorCm > 0
      ? '← 準星稍微往左移一點'
      : '→ 準星稍微往右移一點';

  // Subtle reticle ghost lead pip offset in pixels
  const reticleWindOffsetPxX = Math.max(-34, Math.min(34, windage.requiredAimXCm * 0.55));
  const reticleWindOffsetPxY = Math.max(-22, Math.min(22, -windage.requiredAimYCm * 0.36));

  const clampedStamina = Math.max(0, Math.min(1, isDrawing ? staminaPercent : 1));
  const windAngleDeg = (windState.directionAngle * 180) / Math.PI;

  // 平滑縮放準星外圈：蓄力完成時收斂為綠色穩定圈
  const outerRingScale = isDrawing
    ? isFatigued
      ? 1.08 + Math.sin(breathSeconds * 12) * 0.04
      : Math.max(0.84, 1.38 - drawTension * 0.52)
    : 1.0;

  // 輕微晃動回饋（比原版溫和許多）
  // Target view already projects the actual camera sway; do not add a second shake.
  const jitterAmplitudePx = !isTargetView && isDrawing && isFatigued ? 3.5 : 0;
  const reticleJitterX =
    jitterAmplitudePx > 0 ? Math.sin(breathSeconds * 22.0) * jitterAmplitudePx : 0;
  const reticleJitterY =
    jitterAmplitudePx > 0 ? Math.cos(breathSeconds * 26.0) * jitterAmplitudePx : 0;

  return (
    <>
    <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
      {/* 左上角：簡潔風向與瞄準提示卡 */}
      <div className="game-wind-panel absolute top-[var(--game-hud-top)] left-3 flex flex-col gap-1.5 w-[calc(50%_-_1rem)] sm:w-64 sm:left-4">
        <div
          className={`px-2 sm:px-3 py-2 bg-black/55 backdrop-blur-xs border rounded-lg text-amber-50 shadow-md transition-colors duration-200 ${
            windState.isGusting ? 'border-amber-400/80' : 'border-stone-700/70'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Wind
                className={`hidden sm:block w-4 h-4 ${
                  windState.isGusting ? 'text-amber-400' : 'text-cyan-400'
                }`}
              />
              <span className="text-xs font-bold text-amber-200 whitespace-nowrap">{windLevelLabel}</span>
              <span className="hidden sm:inline text-[11px] text-stone-300">({windState.directionName})</span>
            </div>

            <div className="flex items-center gap-1.5">
              {/* 風向箭頭 */}
              <div
                className="w-5 h-5 rounded-full border border-stone-600 flex items-center justify-center bg-stone-900/85"
                title="風向箭頭"
              >
                <div
                  className={`text-[10px] leading-none transition-transform duration-150 ${
                    windState.isGusting ? 'text-amber-300' : 'text-cyan-300'
                  }`}
                  style={{ transform: `rotate(${windAngleDeg.toFixed(1)}deg)` }}
                >
                  ➤
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowAdvancedStats((prev) => !prev)}
                className="pointer-events-auto p-1 rounded bg-stone-800/80 hover:bg-stone-700 text-stone-300 border border-stone-700/70 cursor-pointer"
                title={showAdvancedStats ? '收起詳細數據' : '展開詳細風速數據'}
              >
                {showAdvancedStats ? (
                  <ChevronUp className="w-3 h-3 text-amber-300" />
                ) : (
                  <ChevronDown className="w-3 h-3 text-stone-400" />
                )}
              </button>
            </div>
          </div>

          {/* 直覺瞄準小提示 */}
          <div className="mt-1.5 pt-1.5 border-t border-stone-800/80 flex items-center gap-1.5 text-[11px]">
            <Crosshair
              className={`w-3.5 h-3.5 shrink-0 ${
                canShoot && isWindageAligned && !offscreenHint
                  ? 'text-emerald-400'
                  : 'text-amber-300'
              }`}
            />
            <span
              className={`font-semibold ${
                canShoot && isWindageAligned && !offscreenHint
                  ? 'text-emerald-300'
                  : 'text-amber-200'
              }`}
            >
              {canShoot ? offscreenHint ?? simpleAimHint : '先完成本關測驗，再開始瞄準'}
            </span>
          </div>

          {/* 選用展開：詳細風速與偏移數據 */}
          {showAdvancedStats && (
            <div className="mt-1.5 pt-1.5 border-t border-stone-800/80 text-[10px] text-stone-300 space-y-1 font-mono">
              <div className="flex justify-between">
                <span>風速:</span>
                <span className="text-cyan-300">{windState.speed.toFixed(1)} m/s</span>
              </div>
              <div className="flex justify-between">
                <span>建議逆風修正:</span>
                <span className="text-amber-300">
                  {Math.abs(windage.requiredAimXCm) < 1.5
                    ? '0 cm'
                    : `${windage.requiredAimXCm > 0 ? '右' : '左'} ${Math.abs(
                        windage.requiredAimXCm
                      ).toFixed(0)} cm`}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 右上角：簡潔蓄力與穩定度狀態條 */}
      {(gameState === 'idle' || isDrawing) && <div className="game-stamina-panel absolute top-[var(--game-hud-top)] right-3 flex flex-col gap-1.5 w-[calc(50%_-_1rem)] sm:w-56 sm:right-4">
        <div
          className={`px-3 py-2 rounded-lg bg-black/55 backdrop-blur-xs border shadow-md transition-colors duration-200 ${
            isFatigued
              ? 'border-red-500/80'
              : isOptimalZone
              ? 'border-emerald-400/80'
              : 'border-stone-700/70'
          }`}
        >
          <div className="flex items-center justify-between text-[11px] mb-1.5">
            <span className="flex items-center gap-1 font-bold text-stone-200">
              <Sparkles
                className={`w-3.5 h-3.5 ${
                  isFatigued
                    ? 'text-red-400'
                    : isOptimalZone
                    ? 'text-emerald-400'
                    : 'text-amber-300'
                }`}
              />
              <span>
                剩餘體力
              </span>
            </span>
            <span className="font-mono text-[10px] text-stone-300">
              {isDrawing ? `${Math.round(clampedStamina * 100)}%` : '100%'}
            </span>
          </div>

          <div className="mt-1 text-[11px] text-stone-200">
            <span className="game-pointer-instruction">{!canShoot ? '先完成本關測驗' : !isDrawing ? '準備開弓' : isFatigued ? '手痠微晃，請放箭' : isOptimalZone ? '瞄準穩定，按「放箭」' : '正在拉弓'}</span>
            <span className="game-touch-instruction">{!canShoot ? '先完成本關測驗' : !isDrawing ? '點一下畫面拉弓' : isFatigued ? '手痠微晃，點畫面放箭' : '拖動瞄準，再點一下放箭'}</span>
          </div>

          <div className="relative h-2 w-full bg-stone-900/95 rounded-full border border-stone-700/75 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-100 ${
                isFatigued
                  ? 'bg-red-500'
                  : isOptimalZone
                  ? 'bg-emerald-400'
                  : 'bg-amber-400'
              }`}
              style={{ width: `${Math.max(5, Math.round(clampedStamina * 100))}%` }}
            />
          </div>

          {isDeepBreath && isDrawing && (
            <div className="mt-1 text-[10px] text-cyan-300 font-semibold">
              已開啟微距穩準輔助
            </div>
          )}
        </div>
      </div>}

      {/* 特寫準星由實際瞄準方向投影；第一身仍保留中央準星。 */}
      {reticleVisible && <div
        data-aim-reticle
        className="absolute pointer-events-none"
        style={{
          left: `${isTargetView ? reticlePosition!.x * 100 : 50}%`,
          top: `${isTargetView ? reticlePosition!.y * 100 : 50}%`,
          transform: 'translate(-50%, -50%)',
        }}
      >
        <div
          className="relative w-24 h-24 flex items-center justify-center transition-transform duration-75"
          style={{
            transform: `translate(${reticleJitterX.toFixed(2)}px, ${reticleJitterY.toFixed(2)}px)`,
          }}
        >
          {/* 外圈縮放提示 */}
          <div
            className={`absolute inset-0 rounded-full border-2 transition-colors duration-200 ${
              isFatigued
                ? 'border-red-500/80 shadow-[0_0_14px_rgba(239,68,68,0.4)]'
                : isOptimalZone
                ? 'border-emerald-400/90 shadow-[0_0_18px_rgba(52,211,153,0.45)]'
                : isDrawing
                ? 'border-amber-400/75'
                : 'border-stone-300/35'
            }`}
            style={{
              transform: `scale(${outerRingScale.toFixed(3)})`,
            }}
          />

          {/* 風偏輔助小點（讓初中生直覺對準） */}
          {Math.abs(windage.requiredAimXCm) >= 3.0 && (
            <div
              className="absolute pointer-events-none transition-all duration-150 flex items-center justify-center"
              style={{
                transform: `translate(${reticleWindOffsetPxX.toFixed(
                  1
                )}px, ${reticleWindOffsetPxY.toFixed(1)}px)`,
              }}
            >
              <div
                className={`w-2.5 h-2.5 rounded-full border ${
                  isWindageAligned
                    ? 'border-emerald-300 bg-emerald-400/50'
                    : 'border-cyan-300 bg-cyan-400/25 border-dashed'
                }`}
              />
            </div>
          )}

          {/* 中央十字準星 */}
          <div className="relative w-8 h-8 flex items-center justify-center">
            <div className="absolute w-full h-px bg-amber-100/60" />
            <div className="absolute h-full w-px bg-amber-100/60" />
            <div
              className={`w-2 h-2 rounded-full transition-colors ${
                isOptimalZone || isWindageAligned
                  ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]'
                  : isFatigued
                  ? 'bg-red-500'
                  : 'bg-amber-300'
              }`}
            />
          </div>
        </div>
      </div>}

    </div>

      {/* Keep shooting controls above the settings dock on short touch screens. */}
      <div className="game-action-panel pointer-events-none fixed z-30 bottom-[calc(env(safe-area-inset-bottom)_+_0.75rem)] left-3 right-3 flex flex-col items-end gap-1.5 sm:bottom-20 sm:left-auto sm:right-4 max-w-[calc(100%_-_1.5rem)]">
        {gameState === 'idle' && (
          <div className="px-3 py-1 rounded-md bg-black/60 border border-stone-700/70 text-[11px] text-amber-100/90 shadow">
            {!canShoot ? '答對本關兩題後，即可開始射箭' : <><span className="game-pointer-instruction">按「開始拉弓」→ 拖動畫面瞄準 → 按「放箭」</span><span className="game-touch-instruction">點畫面拉弓 → 拖動瞄準 → 再點一下放箭</span></>}
          </div>
        )}

        {isDrawing && <div className="px-3 py-1 rounded-md bg-black/60 border border-stone-700/70 text-[11px] text-amber-100/90"><span className="game-pointer-instruction">拖動畫面瞄準，對準後按「放箭」</span><span className="game-touch-instruction">拖動後鬆手不會射箭；再點一下放箭</span></div>}

        {isDrawing ? (
          <button
            onClick={onActionClick}
            className={`min-h-11 px-5 py-2 text-sm font-bold rounded-lg shadow-lg transition-all active:scale-95 cursor-pointer pointer-events-auto border whitespace-nowrap ${
              isOptimalZone
                ? 'text-emerald-950 bg-emerald-400 hover:bg-emerald-300 border-emerald-200'
                : 'text-amber-950 bg-amber-400 hover:bg-amber-300 border-amber-300'
            }`}
          >
            放箭
          </button>
        ) : (
          gameState === 'idle' && (
            <button
              onClick={onActionClick}
              className="flex min-h-11 items-center gap-1.5 px-5 py-2 text-sm font-bold text-amber-100 bg-amber-800/85 hover:bg-amber-700 border border-amber-500/75 rounded-lg shadow-lg transition-all active:scale-95 cursor-pointer pointer-events-auto whitespace-nowrap"
            >
              <ArrowUpCircle className="w-4 h-4 text-amber-300" />
              <span>{canShoot ? '開始拉弓' : '先完成本關測驗'}</span>
            </button>
          )
        )}
      </div>
    </>
  );
};
