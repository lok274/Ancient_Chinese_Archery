/**
 * Per-Stage Knowledge Challenge Progress Hook (初中簡化版 · 無強制20秒等待)
 * - 打開知識挑戰即可直接邊看史料邊作答（不再強制等 20 秒或鎖定拉弓）
 * - 答對本關全部題目後標記為 'passed'，可獲得該關知識徽章
 */

import { useState, useCallback, useEffect } from 'react';
import { STAGE_QUIZ_BANK } from '../data/inquiry/stageQuizBank';

export type GateState = 'unread' | 'read' | 'passed';

export interface StageGate {
  stageId: string;
  state: GateState;
  sourceScrollPct: number;
  sourceDwellMs: number;
  attempts: Record<string, number>;
  solvedQuestionIds: string[];
  passedAt?: number;
}

const GATE_STORAGE_KEY = 'archery.gate.v2';
export const REQUIRED_SCROLL_PCT = 0;
export const REQUIRED_DWELL_MS = 0; // 初中簡化版：取消強制 20 秒等待

function createDefaultGate(stageId: string): StageGate {
  return {
    stageId,
    state: 'read', // 預設即可直接作答，邊閱讀邊答題
    sourceScrollPct: 1,
    sourceDwellMs: 0,
    attempts: {},
    solvedQuestionIds: [],
  };
}

function loadInitialGates(): { gates: Record<string, StageGate>; storageWarning: boolean } {
  const defaultMap: Record<string, StageGate> = {};
  for (const stageId of Object.keys(STAGE_QUIZ_BANK)) {
    defaultMap[stageId] = createDefaultGate(stageId);
  }

  try {
    const testKey = '__archery_gate_test__';
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);

    const raw = window.localStorage.getItem(GATE_STORAGE_KEY);
    if (!raw) {
      return { gates: defaultMap, storageWarning: false };
    }
    const parsed = JSON.parse(raw) as Record<string, StageGate>;
    if (!parsed || typeof parsed !== 'object') {
      return { gates: defaultMap, storageWarning: false };
    }

    const merged: Record<string, StageGate> = { ...defaultMap };
    for (const stageId of Object.keys(STAGE_QUIZ_BANK)) {
      const saved = parsed[stageId];
      if (saved && typeof saved === 'object') {
        const questionIds = STAGE_QUIZ_BANK[stageId].questions.map((q) => q.id);
        const solvedQuestionIds = saved.state === 'passed'
          ? questionIds
          : questionIds.filter((id) =>
              Array.isArray(saved.solvedQuestionIds) && saved.solvedQuestionIds.includes(id)
            );
        const allSolved = questionIds.every((id) => solvedQuestionIds.includes(id));
        merged[stageId] = {
          stageId,
          state: allSolved ? 'passed' : 'read',
          sourceScrollPct:
            typeof saved.sourceScrollPct === 'number'
              ? Math.max(0, Math.min(1, saved.sourceScrollPct))
              : 1,
          sourceDwellMs:
            typeof saved.sourceDwellMs === 'number' ? Math.max(0, saved.sourceDwellMs) : 0,
          attempts:
            saved.attempts && typeof saved.attempts === 'object' ? saved.attempts : {},
          solvedQuestionIds,
          passedAt: typeof saved.passedAt === 'number' ? saved.passedAt : undefined,
        };
      }
    }
    return { gates: merged, storageWarning: false };
  } catch {
    return { gates: defaultMap, storageWarning: true };
  }
}

export function useGateProgress() {
  const [{ gates, storageWarning }, setStore] = useState(loadInitialGates);

  useEffect(() => {
    if (storageWarning) return;
    try {
      window.localStorage.setItem(GATE_STORAGE_KEY, JSON.stringify(gates));
    } catch {
      setStore((prev) => ({ ...prev, storageWarning: true }));
    }
  }, [gates, storageWarning]);

  const getStageGate = useCallback(
    (stageId: string): StageGate => {
      return gates[stageId] || createDefaultGate(stageId);
    },
    [gates]
  );

  const isGatePassed = useCallback(
    (stageId: string): boolean => {
      return (gates[stageId]?.state ?? 'read') === 'passed';
    },
    [gates]
  );

  const updateReadingProgress = useCallback(
    (stageId: string, newScrollPct?: number, deltaDwellMs?: number) => {
      setStore((prev) => {
        const current = prev.gates[stageId] || createDefaultGate(stageId);
        const nextScrollPct =
          newScrollPct !== undefined
            ? Math.max(current.sourceScrollPct, Math.min(1, newScrollPct))
            : current.sourceScrollPct;
        const nextDwellMs =
          deltaDwellMs !== undefined
            ? current.sourceDwellMs + Math.max(0, deltaDwellMs)
            : current.sourceDwellMs;

        const quizSource = STAGE_QUIZ_BANK[stageId];
        const allQuestionIds = quizSource ? quizSource.questions.map((q) => q.id) : [];
        const allSolved =
          allQuestionIds.length > 0 &&
          allQuestionIds.every((id) => current.solvedQuestionIds.includes(id));

        const nextState: GateState = allSolved ? 'passed' : 'read';
        const nextPassedAt =
          nextState === 'passed' && !current.passedAt ? Date.now() : current.passedAt;

        if (
          nextScrollPct === current.sourceScrollPct &&
          nextDwellMs === current.sourceDwellMs &&
          nextState === current.state
        ) {
          return prev;
        }

        return {
          ...prev,
          gates: {
            ...prev.gates,
            [stageId]: {
              ...current,
              state: nextState,
              sourceScrollPct: nextScrollPct,
              sourceDwellMs: nextDwellMs,
              passedAt: nextPassedAt,
            },
          },
        };
      });
    },
    []
  );

  const recordQuestionAttempt = useCallback(
    (stageId: string, questionId: string, isCorrect: boolean) => {
      setStore((prev) => {
        const current = prev.gates[stageId] || createDefaultGate(stageId);
        const prevAttempts = current.attempts[questionId] || 0;
        const nextAttempts = {
          ...current.attempts,
          [questionId]: prevAttempts + 1,
        };

        const nextSolved =
          isCorrect && !current.solvedQuestionIds.includes(questionId)
            ? [...current.solvedQuestionIds, questionId]
            : current.solvedQuestionIds;

        const quizSource = STAGE_QUIZ_BANK[stageId];
        const allQuestionIds = quizSource ? quizSource.questions.map((q) => q.id) : [];
        const allSolved =
          allQuestionIds.length > 0 &&
          allQuestionIds.every((id) => nextSolved.includes(id));

        const nextState: GateState = allSolved ? 'passed' : 'read';
        const nextPassedAt =
          nextState === 'passed' && !current.passedAt ? Date.now() : current.passedAt;

        return {
          ...prev,
          gates: {
            ...prev.gates,
            [stageId]: {
              ...current,
              state: nextState,
              attempts: nextAttempts,
              solvedQuestionIds: nextSolved,
              passedAt: nextPassedAt,
            },
          },
        };
      });
    },
    []
  );

  const resetStageGate = useCallback((stageId: string) => {
    setStore((prev) => ({
      ...prev,
      gates: {
        ...prev.gates,
        [stageId]: createDefaultGate(stageId),
      },
    }));
  }, []);

  const mergePartnerSolvedQuestions = useCallback(
    (stageId: string, partnerSolvedIds: string[]) => {
      const quizSource = STAGE_QUIZ_BANK[stageId];
      if (!quizSource || !Array.isArray(partnerSolvedIds)) return;

      const validSet = new Set(quizSource.questions.map((q) => q.id));
      const verified = partnerSolvedIds.filter((id) => validSet.has(id));
      if (verified.length === 0) return;

      setStore((prev) => {
        const current = prev.gates[stageId] || createDefaultGate(stageId);
        const mergedSolved = Array.from(new Set([...current.solvedQuestionIds, ...verified]));
        const allSolved = quizSource.questions.every((q) => mergedSolved.includes(q.id));

        return {
          ...prev,
          gates: {
            ...prev.gates,
            [stageId]: {
              ...current,
              state: allSolved ? 'passed' : 'read',
              solvedQuestionIds: mergedSolved,
              passedAt: allSolved && !current.passedAt ? Date.now() : current.passedAt,
            },
          },
        };
      });
    },
    []
  );

  return {
    gates,
    storageWarning,
    getStageGate,
    isGatePassed,
    updateReadingProgress,
    recordQuestionAttempt,
    resetStageGate,
    mergePartnerSolvedQuestions,
  };
}
