import { useState, useCallback } from 'react';
import { CASES, Case } from '../data/cases';

export type Screen = 'menu' | 'caseSelect' | 'game' | 'result';

export interface CaseProgress {
  caseId: number;
  completed: boolean;
  stars: number; // 1-3
  hintsUsed: number;
}

export interface GameState {
  screen: Screen;
  selectedCase: Case | null;
  progress: CaseProgress[];
  currentHintLevel: number;
  hintsUsed: number;
  lastQueryResult: import('../services/sqlEngine').QueryResult | null;
  lastFeedback: { status: string; message: string } | null;
  sqlInput: string;
  isRunning: boolean;
  showDossier: boolean;
  showHint: boolean;
  showSchemaModal: boolean;
  caseJustCompleted: boolean;
}

const initialProgress: CaseProgress[] = CASES.map((c) => ({
  caseId: c.id,
  completed: false,
  stars: 0,
  hintsUsed: 0,
}));

// Load progress from localStorage
function loadProgress(): CaseProgress[] {
  try {
    const saved = localStorage.getItem('detectiveGameProgress');
    if (saved) {
      const parsed = JSON.parse(saved) as CaseProgress[];
      // Merge with initial to handle new cases
      return initialProgress.map((init) => {
        const found = parsed.find((p) => p.caseId === init.caseId);
        return found || init;
      });
    }
  } catch {
    // ignore
  }
  return initialProgress;
}

function saveProgress(progress: CaseProgress[]) {
  try {
    localStorage.setItem('detectiveGameProgress', JSON.stringify(progress));
  } catch {
    // ignore
  }
}

export function useGameStore() {
  const [state, setState] = useState<GameState>({
    screen: 'menu',
    selectedCase: null,
    progress: loadProgress(),
    currentHintLevel: 0,
    hintsUsed: 0,
    lastQueryResult: null,
    lastFeedback: null,
    sqlInput: '',
    isRunning: false,
    showDossier: false,
    showHint: false,
    showSchemaModal: false,
    caseJustCompleted: false,
  });

  const goToMenu = useCallback(() => {
    setState((s) => ({ ...s, screen: 'menu', selectedCase: null }));
  }, []);

  const goToCaseSelect = useCallback(() => {
    setState((s) => ({ ...s, screen: 'caseSelect' }));
  }, []);

  const selectCase = useCallback((c: Case) => {
    // Case is unlocked if previous case is completed or it's case 1
    setState((s) => {
      const prevCompleted = c.id === 1 || s.progress.find((p) => p.caseId === c.id - 1)?.completed;
      if (!prevCompleted) return s;
      return {
        ...s,
        screen: 'game',
        selectedCase: c,
        sqlInput: '',
        lastQueryResult: null,
        lastFeedback: null,
        currentHintLevel: 0,
        hintsUsed: 0,
        showDossier: false,
        showHint: false,
        showSchemaModal: false,
        caseJustCompleted: false,
      };
    });
  }, []);

  const setSqlInput = useCallback((sql: string) => {
    setState((s) => ({ ...s, sqlInput: sql }));
  }, []);

  const setRunning = useCallback((v: boolean) => {
    setState((s) => ({ ...s, isRunning: v }));
  }, []);

  const setQueryResult = useCallback(
    (result: import('../services/sqlEngine').QueryResult, feedback: { status: string; message: string }) => {
      setState((s) => {
        let newProgress = s.progress;
        let caseJustCompleted = false;

        if (feedback.status === 'success' && s.selectedCase) {
          const hintsUsed = s.hintsUsed;
          let stars = 3;
          if (hintsUsed >= 3) stars = 1;
          else if (hintsUsed >= 1) stars = 2;

          newProgress = s.progress.map((p) =>
            p.caseId === s.selectedCase!.id
              ? {
                  ...p,
                  completed: true,
                  stars: Math.max(p.stars, stars),
                  hintsUsed,
                }
              : p,
          );
          saveProgress(newProgress);
          caseJustCompleted = true;
        }

        return {
          ...s,
          lastQueryResult: result,
          lastFeedback: feedback,
          progress: newProgress,
          caseJustCompleted,
        };
      });
    },
    [],
  );

  const useHint = useCallback(() => {
    setState((s) => {
      const newLevel = Math.min(s.currentHintLevel + 1, 3);
      const newHintsUsed = s.hintsUsed + (newLevel > s.currentHintLevel ? 1 : 0);
      return {
        ...s,
        currentHintLevel: newLevel,
        hintsUsed: newHintsUsed,
        showHint: true,
      };
    });
  }, []);

  const toggleDossier = useCallback(() => {
    setState((s) => ({ ...s, showDossier: !s.showDossier }));
  }, []);

  const toggleHint = useCallback(() => {
    setState((s) => ({ ...s, showHint: !s.showHint }));
  }, []);

  const toggleSchema = useCallback(() => {
    setState((s) => ({ ...s, showSchemaModal: !s.showSchemaModal }));
  }, []);

  const clearQuery = useCallback(() => {
    setState((s) => ({ ...s, sqlInput: '', lastQueryResult: null, lastFeedback: null, caseJustCompleted: false }));
  }, []);

  const isUnlocked = useCallback(
    (caseId: number) => {
      if (caseId === 1) return true;
      return state.progress.find((p) => p.caseId === caseId - 1)?.completed ?? false;
    },
    [state.progress],
  );

  const totalCompleted = state.progress.filter((p) => p.completed).length;
  const totalStars = state.progress.reduce((acc, p) => acc + p.stars, 0);

  return {
    state,
    goToMenu,
    goToCaseSelect,
    selectCase,
    setSqlInput,
    setRunning,
    setQueryResult,
    useHint,
    toggleDossier,
    toggleHint,
    toggleSchema,
    clearQuery,
    isUnlocked,
    totalCompleted,
    totalStars,
  };
}
