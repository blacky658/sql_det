import { useCallback } from 'react';
import { useGameStore } from './store/gameStore';
import { runQuery } from './services/sqlEngine';
import { CASES } from './data/cases';
import MenuScreen from './components/MenuScreen';
import CaseSelectScreen from './components/CaseSelectScreen';
import GameScreen from './components/GameScreen';
import DossierModal from './components/DossierModal';
import HintModal from './components/HintModal';
import SchemaModal from './components/SchemaModal';

export default function App() {
  const store = useGameStore();
  const { state, goToMenu, goToCaseSelect, selectCase, setSqlInput, setRunning, setQueryResult,
    useHint, toggleDossier, toggleHint, toggleSchema, clearQuery, isUnlocked, totalCompleted, totalStars } = store;

  const hasSave = state.progress.some((p) => p.completed);

  const handleRun = useCallback(async () => {
    if (!state.selectedCase || !state.sqlInput.trim()) return;
    setRunning(true);

    const result = await runQuery(state.selectedCase.schemaSQL, state.sqlInput);

    let feedback: { status: string; message: string };

    if (result.error) {
      feedback = { status: 'error', message: result.error };
    } else {
      feedback = state.selectedCase.expectedResultCheck(result.rows);
    }

    setQueryResult(result, feedback);
    setRunning(false);
  }, [state.selectedCase, state.sqlInput, setRunning, setQueryResult]);

  const handleHintRequest = useCallback(() => {
    useHint(); // already sets showHint: true inside
  }, [useHint]);

  const handleNextCase = useCallback(() => {
    if (!state.selectedCase) return;
    const nextCaseId = state.selectedCase.id + 1;
    if (nextCaseId > CASES.length) {
      goToCaseSelect();
      return;
    }
    const nextCase = CASES.find((c) => c.id === nextCaseId);
    if (nextCase && isUnlocked(nextCase.id)) {
      selectCase(nextCase);
    } else {
      goToCaseSelect();
    }
  }, [state.selectedCase, selectCase, goToCaseSelect, isUnlocked]);

  const caseProgress = state.selectedCase
    ? state.progress.find((p) => p.caseId === state.selectedCase!.id)!
    : { caseId: 0, completed: false, stars: 0, hintsUsed: 0 };

  return (
    <>
      {/* MENU */}
      {state.screen === 'menu' && (
        <MenuScreen
          onNewGame={goToCaseSelect}
          onContinue={goToCaseSelect}
          hasSave={hasSave}
          totalCompleted={totalCompleted}
          totalStars={totalStars}
        />
      )}

      {/* CASE SELECT */}
      {state.screen === 'caseSelect' && (
        <CaseSelectScreen
          progress={state.progress}
          onSelect={selectCase}
          onBack={goToMenu}
          isUnlocked={isUnlocked}
        />
      )}

      {/* GAME SCREEN */}
      {state.screen === 'game' && state.selectedCase && (
        <>
          <GameScreen
            currentCase={state.selectedCase}
            sqlInput={state.sqlInput}
            onSqlChange={setSqlInput}
            onRun={handleRun}
            onHint={handleHintRequest}
            onClear={clearQuery}
            onBack={goToCaseSelect}
            onShowDossier={toggleDossier}
            onShowSchema={toggleSchema}
            queryResult={state.lastQueryResult}
            feedback={state.lastFeedback}
            isRunning={state.isRunning}
            hintsUsed={state.hintsUsed}
            currentHintLevel={state.currentHintLevel}
            caseProgress={caseProgress}
            caseJustCompleted={state.caseJustCompleted}
            onNextCase={handleNextCase}
          />

          {/* Modals */}
          {state.showDossier && (
            <DossierModal
              currentCase={state.selectedCase}
              onClose={toggleDossier}
            />
          )}

          {state.showHint && (
            <HintModal
              currentCase={state.selectedCase}
              currentHintLevel={state.currentHintLevel}
              hintsUsed={state.hintsUsed}
              onClose={toggleHint}
              onNextHint={() => {
                useHint();
              }}
            />
          )}

          {state.showSchemaModal && (
            <SchemaModal
              currentCase={state.selectedCase}
              onClose={toggleSchema}
            />
          )}
        </>
      )}
    </>
  );
}
