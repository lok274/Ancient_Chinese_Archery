import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { GameMode, MartialRank, ShotResult, MARTIAL_RANKS } from '../types/archery';
import { GAME_MODE_LABELS } from '../state/gameMode';
import {
  RotateCcw,
  ArrowRight,
  Users,
  Award,
  Lock,
} from 'lucide-react';
import { archeryAudio } from '../audio/ArcheryAudio';

interface ExamSummaryModalProps {
  gameMode: GameMode;
  onChangeMode: () => void;
  currentRank: MartialRank;
  shotResults: ShotResult[];
  isHeritageBadgeEarned: boolean;
  isNextStageGatePassed: boolean;
  onRetry: () => void;
  onNextRank: (nextRank: MartialRank) => void;
  onOpenNextStageQuiz: (nextRank: MartialRank) => void;
  onOpenRelayModal?: () => void;
}

const STAGE_CHINA_MILESTONE: Record<string, { title: string; detail: string }> = {
  rank_wusheng: {
    title: '中國奧運記憶 · 2008 北京奧運張娟娟破壟斷奪金',
    detail:
      '2008年8月14日，張娟娟在北京奧林匹克公園射箭場大雨中連克三位韓國名將，決賽以 110:109 擊敗衛冕冠軍朴成賢，奪得中國奧運史上首枚射箭金牌！',
  },
  rank_xiucai: {
    title: '中國奧運記憶 · 2012 倫敦奧運戴小祥男單歷史突破',
    detail:
      '2012年倫敦奧運會，戴小祥在男子個人淘汰賽中多次通過一箭決生死（Shoot-off）闖入四強並奪得銅牌，實現中國男子射箭奧運個人獎牌零的突破。',
  },
  rank_juren: {
    title: '中國奧運記憶 · 2024 巴黎奧運中國女團榮軍院激戰奪銀',
    detail:
      '2024年巴黎奧運會，由李佳蔓、楊曉蕾、安琦軒組成的中國女子射箭隊在決賽0:4落後絕境下連扳兩局拖入加賽，最終斬獲銀牌，展現頑強拼搏的中國射箭精神。',
  },
  rank_zhuangyuan: {
    title: '中華射藝傳承 · 從 1984 李玲娟五破奧運紀錄到當代世界之巔',
    detail:
      '自1984年洛杉磯奧運會李玲娟首奪銀牌、五破奧運紀錄以來，中國射箭隊已在奧運賽場斬獲 1 金 7 銀 2 銅，並多次在世界盃與亞運會擊敗強敵奪冠！',
  },
};

export const ExamSummaryModal: React.FC<ExamSummaryModalProps> = ({
  gameMode,
  onChangeMode,
  currentRank,
  shotResults,
  isHeritageBadgeEarned,
  isNextStageGatePassed,
  onRetry,
  onNextRank,
  onOpenNextStageQuiz,
  onOpenRelayModal,
}) => {
  const totalScore = shotResults.reduce((sum, r) => sum + r.score, 0);
  const isPassed = totalScore >= currentRank.qualifyScore;
  const bullseyes = shotResults.filter((r) => r.score === 10).length;
  const averageScore =
    shotResults.length > 0 ? (totalScore / shotResults.length).toFixed(1) : '0.0';

  const currentIndex = MARTIAL_RANKS.findIndex((r) => r.id === currentRank.id);
  const nextRank =
    currentIndex < MARTIAL_RANKS.length - 1 ? MARTIAL_RANKS[currentIndex + 1] : null;
  const milestone =
    STAGE_CHINA_MILESTONE[currentRank.id] || STAGE_CHINA_MILESTONE.rank_wusheng;

  useEffect(() => {
    if (isPassed) {
      archeryAudio.playDrum();
      confetti({
        particleCount: 90,
        spread: 75,
        origin: { y: 0.6 },
        colors: ['#ef4444', '#facc15', '#38bdf8', '#ffffff'],
      });
    }
  }, [isPassed]);

  // OBJ-PEER / OBJ-IDENTITY: keep results and relay actions visible; history remains expandable.
  return (
    <div className="exam-summary-overlay fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md">
      <section role="dialog" aria-modal="true" aria-labelledby="exam-summary-title" className="exam-summary bg-slate-900 border-2 border-amber-500/80 rounded-xl shadow-2xl text-amber-50">
        <header className="exam-summary-header border-b border-slate-700">
          <div>
            <h2 id="exam-summary-title" className="font-bold text-white">{currentRank.title} · 六箭結算</h2>
            <p className="exam-summary-venue text-xs text-slate-400 mt-1">{currentRank.frontierPass} · 射距 {currentRank.targetDistance} 米</p>
          </div>
          <span className="exam-summary-mode text-xs text-cyan-200">{GAME_MODE_LABELS[gameMode]} · 遊戲成績</span>
        </header>

        <div className="exam-summary-body">
          <div className="exam-summary-overview">
            <section aria-label="本輪總成績" className={`exam-summary-result rounded-lg border ${isPassed ? 'bg-emerald-950/40 border-emerald-500/60' : 'bg-slate-950/70 border-slate-700'}`}>
              <div className="exam-summary-total flex items-baseline gap-2">
                <strong className="font-mono tabular-nums text-amber-300">{totalScore}<span className="text-sm text-slate-400"> / 60</span></strong>
                <span className="text-sm text-slate-300">本輪總分</span>
              </div>
              <p className={`exam-summary-status font-bold ${isPassed ? 'text-emerald-300' : 'text-amber-200'}`}>
                {isPassed ? (nextRank ? '本關達標，可以挑戰下一關' : '完成全部關卡挑戰') : '未達標，再試一次'}
              </p>
              <p className="exam-summary-target text-slate-300">
                達標 {currentRank.qualifyScore} 環{!isPassed && ` · 尚差 ${currentRank.qualifyScore - totalScore} 環`}
              </p>
              {isHeritageBadgeEarned && <p className="exam-summary-badge flex items-center gap-1 text-amber-300"><Award className="w-4 h-4 shrink-0" />香港射藝探究徽章</p>}
            </section>

            <details className="exam-summary-history rounded-lg bg-red-950/30 border border-red-500/30">
              <summary className="cursor-pointer text-amber-300 font-semibold">奧運與史話<span className="ml-2 text-slate-400 font-normal">展開閱讀</span></summary>
              <div className="pt-2 space-y-1 text-xs">
                <p className="font-bold text-amber-200">{milestone.title}</p>
                <p className="text-slate-200 leading-relaxed">{milestone.detail}</p>
              </div>
            </details>
          </div>

          <section aria-label="六箭成績" className="exam-summary-scores min-w-0">
            <h3 className="text-sm font-bold text-slate-200">六箭成績</h3>
            <div className="exam-summary-score-grid grid grid-cols-6">
              {shotResults.map((res, i) => (
                <div key={i} className={`exam-summary-shot flex flex-col items-center justify-center rounded border ${res.score >= 9 ? 'bg-amber-400/20 border-amber-400 text-amber-300' : res.score >= 7 ? 'bg-red-500/20 border-red-500/60 text-red-200' : res.score >= 5 ? 'bg-sky-500/20 border-sky-500/60 text-sky-200' : 'bg-slate-800 border-slate-700 text-slate-300'}`}>
                  <span className="exam-summary-shot-label text-slate-400">第{i + 1}箭</span>
                  <strong className="exam-summary-shot-score font-mono tabular-nums">{res.score}</strong>
                </div>
              ))}
            </div>
            <p className="exam-summary-stats text-slate-400">平均 <span className="font-mono text-amber-300">{averageScore}</span> 環 · 10環箭 <span className="font-mono text-amber-300">{bullseyes}</span> 支</p>
            <p className="exam-summary-tip text-xs text-slate-400">觀察風向，向逆風方向微調瞄準，再試一次。</p>
          </section>
        </div>

        <footer className="exam-summary-actions border-t border-slate-700 bg-slate-900">
          <button type="button" onClick={onRetry} className="bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100"><RotateCcw className="w-4 h-4 shrink-0" /><span>重賽本輪</span></button>
          {isPassed && nextRank && (isNextStageGatePassed ? (
            <button type="button" onClick={() => onNextRank(nextRank)} title={nextRank.title} className="bg-amber-400 hover:bg-amber-300 text-amber-950 font-bold"><span>挑戰下一關</span><ArrowRight className="w-4 h-4 shrink-0" /></button>
          ) : (
            <button type="button" onClick={() => onOpenNextStageQuiz(nextRank)} title={`下一關（${nextRank.title}）未解鎖，前往測驗`} className="bg-amber-400 hover:bg-amber-300 text-amber-950 font-bold"><Lock className="w-4 h-4 shrink-0" /><span>下一關測驗</span></button>
          ))}
          {onOpenRelayModal && <button type="button" onClick={onOpenRelayModal} className="bg-sky-400 hover:bg-sky-300 text-sky-950 font-bold"><Users className="w-4 h-4 shrink-0" /><span>接力分享</span></button>}
          <button type="button" onClick={onChangeMode} className="border border-slate-600 hover:bg-slate-800 text-slate-200">切換遊玩模式</button>
        </footer>
      </section>
    </div>
  );
};
