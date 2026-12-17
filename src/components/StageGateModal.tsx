/** Full-screen knowledge challenge with independently scrolling reading and question columns. */

import React, { useEffect, useRef, useState } from 'react';
import {
  Lock,
  Unlock,
  CheckCircle2,
  X,
  ArrowRight,
  Tag,
  Copy,
  Check,
  AlertTriangle,
  Users,
  Award,
} from 'lucide-react';
import { getQuizSourceForStage } from '../data/inquiry/stageQuizBank';
import { StageGate } from '../state/useGateProgress';
import { SourceReader } from './SourceReader';
import { QuizQuestionCard } from './QuizQuestionCard';
import { SOURCE_ANCHORS } from '../data/inquiry/sourceAnchors';
import { AICommentaryDraftState } from '../state/useInquiryProgress';

interface StageGateModalProps {
  unlocksShooting?: boolean;
  isOpen: boolean;
  stageId: string;
  stageTitle: string;
  gate: StageGate;
  storageWarning: boolean;
  partnerPreviewBanner?: string | null;
  sourceAnnotations: Record<string, string[]>;
  aiCommentary: AICommentaryDraftState;
  onUpdateReadingProgress: (scrollPct?: number, deltaDwellMs?: number) => void;
  onRecordAttempt: (questionId: string, isCorrect: boolean) => void;
  onToggleSourceKeyword: (sourceId: string, keyword: string) => void;
  onUpdateAICommentary: (patch: Partial<AICommentaryDraftState>) => void;
  onClose: () => void;
}

const FACT_CHECK_LABELS: Array<{
  key: keyof AICommentaryDraftState['checklist'];
  label: string;
}> = [
  { key: 'traceableSource', label: '1. 來源是否可追溯？（是否標明博物館、典籍或奧運官方紀錄）' },
  { key: 'numbersMatchSource', label: '2. 數字是否與原始材料一致？（年份、距離、環數無誤）' },
  { key: 'noHyperbole', label: '3. 是否避免了誇大或情緒化表述？（以客觀事實陳述）' },
  { key: 'nationalHkLink', label: '4. 是否說明了與香港／國家的關聯？' },
];

export const StageGateModal: React.FC<StageGateModalProps> = ({
  unlocksShooting = false,
  isOpen,
  stageId,
  stageTitle,
  gate,
  storageWarning,
  partnerPreviewBanner,
  sourceAnnotations,
  aiCommentary,
  onUpdateReadingProgress,
  onRecordAttempt,
  onToggleSourceKeyword,
  onUpdateAICommentary,
  onClose,
}) => {
  const [highlightedBlocks, setHighlightedBlocks] = useState<number[]>([]);
  const [activeRightMode, setActiveRightMode] = useState<'quiz' | 'annotation'>('quiz');
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [openedAsReview] = useState(gate.state === 'passed');
  const completionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && gate.state === 'passed') {
      completionRef.current?.scrollIntoView({ block: 'nearest' });
    }
  }, [isOpen, gate.state]);

  if (!isOpen) return null;

  const source = getQuizSourceForStage(stageId);
  const totalQuestions = source.questions.length;
  const solvedCount = source.questions.filter((q) =>
    gate.solvedQuestionIds.includes(q.id)
  ).length;
  const isReadOrPassed = gate.state === 'read' || gate.state === 'passed';
  const isPassed = gate.state === 'passed';
  const isOptionalHeritageQuiz = stageId === 'heritage-hk';

  const aiPromptTemplate = `請根據以下可查證史料，為「${stageTitle}」撰寫一段 100 字以內的客觀射藝解說：\n1. 引用《考工記》或奧運官方紀錄中的具體事實；\n2. 說明內地與香港射藝文化或科研發展的關聯；\n3. 嚴禁誇大或虛構數據。`;

  const handleCopyPrompt = () => {
    navigator.clipboard?.writeText(aiPromptTemplate);
    setCopiedPrompt(true);
    window.setTimeout(() => setCopiedPrompt(false), 2000);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="stage-quiz-title"
      className="fixed inset-0 z-50 h-dvh w-full bg-slate-950 text-slate-100 flex flex-col overflow-hidden"
    >
      <div className="flex flex-col w-full h-full min-h-0 overflow-hidden">
        <div className="px-3 sm:px-4 py-3 bg-gradient-to-r from-red-950/80 via-slate-950 to-slate-950 border-b border-slate-800 flex flex-wrap items-start justify-between gap-2 shrink-0">
          <div className="flex flex-1 min-w-0 items-center gap-2.5">
            <div
              className={`hidden sm:block p-2 rounded-lg border ${
                isPassed
                  ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                  : 'bg-amber-500/20 border-amber-400/50 text-amber-300'
              }`}
            >
              {isPassed ? <Unlock className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono text-amber-400 font-bold tracking-wider">
                  {isOptionalHeritageQuiz
                    ? '香港射藝小挑戰'
                    : openedAsReview
                    ? '重溫小挑戰'
                    : '知識小挑戰 · 每關兩題'}
                </span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    isPassed
                      ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-400/50'
                      : unlocksShooting
                      ? 'bg-amber-500/25 text-amber-300 border border-amber-400/50'
                      : 'bg-sky-500/25 text-sky-300 border border-sky-400/50'
                  }`}
                >
                  {isPassed
                    ? '✓ 已完成挑戰'
                    : unlocksShooting
                    ? '答對兩題解鎖'
                    : '選答挑戰'}
                </span>
              </div>
              <h2 id="stage-quiz-title" className="text-sm sm:text-base font-bold text-white mt-0.5">
                {stageTitle} — {source.title}
              </h2>
            </div>
          </div>

          <div className="contents">
            {openedAsReview && !isOptionalHeritageQuiz && (
              <div className="order-3 sm:order-2 flex w-full sm:w-auto items-center bg-slate-900 p-0.5 rounded-lg border border-slate-800 text-xs">
                <button
                  type="button"
                  onClick={() => setActiveRightMode('quiz')}
                  className={`min-h-11 px-2.5 py-1 rounded-md font-bold cursor-pointer transition-colors ${
                    activeRightMode === 'quiz'
                      ? 'bg-amber-400 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  小挑戰 ({solvedCount}/{totalQuestions})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveRightMode('annotation')}
                  className={`min-h-11 px-2.5 py-1 rounded-md font-bold cursor-pointer transition-colors flex items-center gap-1 ${
                    activeRightMode === 'annotation'
                      ? 'bg-amber-400 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Tag className="w-3 h-3" />
                  <span>延伸閱讀</span>
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              className="order-2 sm:order-3 min-h-11 min-w-11 flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              title="關閉並返回射箭場"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Private Mode / localStorage Warning */}
        {storageWarning && (
          <div className="px-4 py-1.5 bg-amber-950/90 border-b border-amber-500/50 text-amber-200 text-[11px] flex items-center gap-2 shrink-0">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>
              偵測到無痕模式或瀏覽器停用了 localStorage：本局准入進度將暫存於記憶體中，重新整理頁面後需重新作答。
            </span>
          </div>
        )}

        {/* Partner Relay Reading Preview Banner (Section 8.7: Student B has not passed yet) */}
        {partnerPreviewBanner && !isPassed && (
          <div className="px-4 py-2 bg-sky-950/90 border-b border-sky-400/60 text-sky-200 text-xs flex items-center gap-2 shrink-0">
            <Users className="w-4 h-4 text-sky-400 shrink-0" />
            <span className="font-bold">{partnerPreviewBanner}</span>
          </div>
        )}

        <div className="min-h-0 flex-1 grid grid-cols-2 overflow-hidden">
          <div
            role="region"
            aria-label="提示資料"
            className="min-w-0 min-h-0 overflow-hidden"
          >
            <SourceReader
              source={source}
              gate={gate}
              highlightedBlockIndices={highlightedBlocks}
              onUpdateReadingProgress={onUpdateReadingProgress}
            />
          </div>

          <div
            role="region"
            aria-label={activeRightMode === 'quiz' ? '題目' : '延伸閱讀'}
            className="min-w-0 min-h-0 flex flex-col bg-slate-900 overflow-hidden"
          >
            {activeRightMode === 'quiz' ? (
              <>
                {/* Quiz Progress Header (`已答對 X / Y` + filled dots + live unlock status) */}
                <div className="px-4 py-3 bg-slate-950/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 shrink-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-amber-300">
                      已答對 {solvedCount} / {totalQuestions}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {source.questions.map((q) => {
                        const solved = gate.solvedQuestionIds.includes(q.id);
                        return (
                          <span
                            key={q.id}
                            className={`w-2.5 h-2.5 rounded-full transition-colors ${
                              solved
                                ? 'bg-emerald-400 shadow-[0_0_6px_#34d399]'
                                : 'bg-slate-700'
                            }`}
                            title={q.id}
                          />
                        );
                      })}
                    </div>
                  </div>

                  {!isReadOrPassed ? (
                    <span className="text-[11px] text-amber-300 font-semibold animate-pulse">
                      {gate.sourceScrollPct >= 0.95
                        ? `細讀計時中（還需 ${Math.max(
                            1,
                            Math.ceil(
                              ((stageId === 'heritage-hk' ? 5000 : 20000) - gate.sourceDwellMs) /
                                1000
                            )
                          )} 秒自動解鎖作答）`
                        : '請先向下捲動閱讀左側資料至底部（≥95%）'}
                    </span>
                  ) : (
                    <span className="text-[11px] text-emerald-300 font-bold">
                      可以邊看提示邊答
                    </span>
                  )}
                </div>

                {/* Scrollable Question Cards */}
                <div
                  className={`min-h-0 flex-1 overflow-y-auto overscroll-contain p-2 sm:p-4 space-y-3.5 transition-opacity duration-300 ${
                    isReadOrPassed ? 'opacity-100' : 'opacity-75'
                  }`}
                >
                  {/* Passing Banner (Section 8.3: 本關卡准入已解鎖 + 進入射箭場) */}
                  {isPassed && (
                    <div ref={completionRef} className="p-4 rounded-xl bg-gradient-to-r from-emerald-950/90 via-teal-950/80 to-slate-900 border-2 border-emerald-400 shadow-xl space-y-3 animate-in zoom-in-95 duration-200">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-emerald-300 font-bold text-sm">
                          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                          <span>
                            {isOptionalHeritageQuiz
                              ? '恭喜獲頒「香港射藝探究徽章」！'
                              : '兩題都答對了！'}
                          </span>
                        </div>
                        {isOptionalHeritageQuiz && (
                          <span className="px-2 py-0.5 rounded bg-amber-400 text-slate-950 font-bold text-[10px] flex items-center gap-1">
                            <Award className="w-3 h-3" />
                            香港射藝探究徽章
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-200 leading-relaxed">
                        {isOptionalHeritageQuiz
                          ? '你已完成香港與內地同源射藝文化的選修探究測驗！徽章將顯示於完賽結算公報中。'
                          : '已完成本關小挑戰，可以繼續射箭。'}
                      </p>
                      <button
                        type="button"
                        onClick={onClose}
                        className="w-full py-2.5 px-4 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg cursor-pointer transition-transform active:scale-98"
                      >
                        <span>{unlocksShooting ? '開始射箭' : '返回射箭場'}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  {source.questions.map((q, idx) => (
                    <QuizQuestionCard
                      key={q.id}
                      index={idx}
                      question={q}
                      isSolved={gate.solvedQuestionIds.includes(q.id)}
                      attemptsCount={gate.attempts[q.id] || 0}
                      disabled={!isReadOrPassed}
                      onSelectOption={(qId, _optIdx, isCorrect) =>
                        onRecordAttempt(qId, isCorrect)
                      }
                      onHighlightSourceBlocks={(refs) => setHighlightedBlocks(refs)}
                    />
                  ))}
                </div>
              </>
            ) : (
              /* Section 8.9: Optional Student-Authored Extension — 史料標註 Worksheet after passing */
              <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
                <div className="p-3.5 rounded-lg bg-slate-950 border border-amber-500/40 space-y-1.5">
                  <div className="font-bold text-amber-300 flex items-center gap-1.5">
                    <Tag className="w-4 h-4" />
                    <span>8.9 延伸探究工作紙：原始史料關鍵詞標註 〔OBJ-PEER〕</span>
                  </div>
                  <p className="text-slate-300 leading-relaxed">
                    通過關卡准入後，你可從原始史料錨點（`sourceAnchors.ts`）挑選關鍵詞標註，並可透過同儕接力碼與搭檔分享標註成果。
                  </p>
                </div>

                <div className="space-y-2.5">
                  {SOURCE_ANCHORS.map((anchor) => {
                    const activeTags = sourceAnnotations[anchor.id] || [];
                    return (
                      <div
                        key={anchor.id}
                        className="p-3 rounded-lg bg-slate-950/90 border border-slate-800 space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-amber-200">{anchor.title}</span>
                          <span className="text-[10px] font-mono text-slate-400">
                            {anchor.dateNote}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-300 leading-relaxed">
                          {anchor.excerpt}
                        </p>
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {anchor.suggestedKeywords.map((kw) => {
                            const tagged = activeTags.includes(kw);
                            return (
                              <button
                                key={kw}
                                type="button"
                                onClick={() => onToggleSourceKeyword(anchor.id, kw)}
                                className={`px-2 py-0.5 rounded text-[11px] border cursor-pointer transition-colors ${
                                  tagged
                                    ? 'bg-amber-400 text-slate-950 border-amber-300 font-bold'
                                    : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-amber-400/60'
                                }`}
                              >
                                {tagged ? `✓ #${kw}` : `+ #${kw}`}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Copyable Prompt Template + Mandatory 4-Item Human Fact-Check Checklist (Section 8.9) */}
                <div className="p-3.5 rounded-lg bg-slate-950 border border-sky-500/40 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sky-300">
                      AI 輔助解說提示詞模板與人工事實核查清單
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyPrompt}
                      className="flex items-center gap-1 px-2.5 py-1 rounded bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/50 text-sky-200 text-[11px] font-bold cursor-pointer"
                    >
                      {copiedPrompt ? (
                        <Check className="w-3 h-3 text-emerald-400" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                      <span>{copiedPrompt ? '已複製提示詞' : '複製提示詞模板'}</span>
                    </button>
                  </div>

                  <div className="p-2 rounded bg-slate-900 border border-slate-800 font-mono text-[11px] text-slate-300">
                    {aiPromptTemplate}
                  </div>

                  <div className="space-y-1.5 pt-1">
                    <div className="text-[11px] font-bold text-amber-300">
                      人工事實核查清單（必須逐項核對）：
                    </div>
                    {FACT_CHECK_LABELS.map((item) => (
                      <label
                        key={String(item.key)}
                        className="flex items-center gap-2 text-[11px] text-slate-200 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={aiCommentary.checklist[item.key]}
                          onChange={(e) =>
                            onUpdateAICommentary({
                              checklist: {
                                ...aiCommentary.checklist,
                                [item.key]: e.target.checked,
                              },
                            })
                          }
                          className="accent-amber-400"
                        />
                        <span>{item.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
