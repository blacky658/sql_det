import { useRef, useEffect } from 'react';
import { Case } from '../data/cases';
import { QueryResult } from '../services/sqlEngine';
import { CaseProgress } from '../store/gameStore';
import SqlReference from './SqlReference';

interface GameScreenProps {
  currentCase: Case;
  sqlInput: string;
  onSqlChange: (v: string) => void;
  onRun: () => void;
  onHint: () => void;
  onClear: () => void;
  onBack: () => void;
  onShowDossier: () => void;
  onShowSchema: () => void;
  queryResult: QueryResult | null;
  feedback: { status: string; message: string } | null;
  isRunning: boolean;
  hintsUsed: number;
  currentHintLevel: number;
  caseProgress: CaseProgress;
  caseJustCompleted: boolean;
  onNextCase: () => void;
}

function Stars({ count, max = 3 }: { count: number; max?: number }) {
  return (
    <span className="flex gap-0.5">
      {Array.from({ length: max }).map((_, i) => (
        <span key={i} className={i < count ? 'text-amber-400' : 'text-gray-700'}>★</span>
      ))}
    </span>
  );
}

const STATUS_STYLES = {
  success: 'border-green-700 bg-green-950/60 text-green-300',
  partial: 'border-amber-700 bg-amber-950/60 text-amber-300',
  extra: 'border-orange-700 bg-orange-950/60 text-orange-300',
  wrong: 'border-red-700 bg-red-950/60 text-red-300',
  error: 'border-red-700 bg-red-950/60 text-red-300',
};

const STATUS_ICONS = {
  success: '✅',
  partial: '⚠️',
  extra: '⚠️',
  wrong: '❌',
  error: '❌',
};

export default function GameScreen({
  currentCase,
  sqlInput,
  onSqlChange,
  onRun,
  onHint,
  onClear,
  onBack,
  onShowDossier,
  onShowSchema,
  queryResult,
  feedback,
  isRunning,
  hintsUsed,
  caseProgress,
  caseJustCompleted,
  onNextCase,
}: GameScreenProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [currentCase.id]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      onRun();
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const ta = e.currentTarget;
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      const newVal = sqlInput.substring(0, start) + '  ' + sqlInput.substring(end);
      onSqlChange(newVal);
      setTimeout(() => {
        ta.selectionStart = ta.selectionEnd = start + 2;
      }, 0);
    }
  };

  const feedbackStatus = feedback?.status as keyof typeof STATUS_STYLES | undefined;

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col text-white font-sans">
      {/* Top bar */}
      <div className="border-b border-gray-800 bg-gray-900/90 backdrop-blur px-4 py-3 flex items-center gap-3 flex-shrink-0">
        <button
          onClick={onBack}
          className="text-gray-500 hover:text-white transition-colors text-sm flex items-center gap-1 px-3 py-1.5 rounded-lg hover:bg-gray-800"
        >
          ← Дела
        </button>

        <div className="flex-1 flex items-center gap-3 min-w-0">
          <div className="bg-blue-900/40 border border-blue-800/50 rounded-lg px-3 py-1 flex-shrink-0">
            <span className="text-blue-400 text-xs font-mono font-bold">ДЕЛО №{currentCase.id}</span>
          </div>
          <h1 className="text-white font-bold truncate">{currentCase.title}</h1>
          <span className="text-gray-600 text-sm hidden md:block truncate">{currentCase.subtitle}</span>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <Stars count={caseProgress.stars} />
          <div className={`px-2 py-1 rounded text-xs font-mono border ${
            currentCase.difficulty === 1 ? 'text-green-400 border-green-900 bg-green-950/30' :
            currentCase.difficulty === 2 ? 'text-amber-400 border-amber-900 bg-amber-950/30' :
            'text-red-400 border-red-900 bg-red-950/30'
          }`}>
            {'★'.repeat(currentCase.difficulty)}{'☆'.repeat(3 - currentCase.difficulty)}
          </div>
        </div>
      </div>

      {/* Case completed banner */}
      {caseJustCompleted && (
        <div className="bg-green-900/30 border-b border-green-800/50 px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🎉</span>
            <div>
              <p className="text-green-300 font-bold">Дело раскрыто!</p>
              <p className="text-green-500 text-sm">
                Итог: {hintsUsed === 0 ? '3 звезды (без подсказок!)' : hintsUsed <= 1 ? '2 звезды' : '1 звезда'}
              </p>
            </div>
          </div>
          <button
            onClick={onNextCase}
            className="px-5 py-2 bg-green-700 hover:bg-green-600 text-white font-bold rounded-lg transition-all text-sm flex items-center gap-2"
          >
            Следующее дело →
          </button>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col lg:flex-row gap-0 overflow-hidden">

        {/* LEFT: Case dossier */}
        <div className="lg:w-80 xl:w-96 flex-shrink-0 border-b lg:border-b-0 lg:border-r border-gray-800 flex flex-col bg-gray-900/30">
          {/* Story */}
          <div className="p-4 border-b border-gray-800">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-lg">📁</span>
              <h3 className="text-white font-bold text-sm uppercase tracking-wider">Досье</h3>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed">{currentCase.story}</p>
          </div>

          {/* Task */}
          <div className="p-4 border-b border-gray-800 bg-blue-950/20">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-lg">📋</span>
              <h3 className="text-blue-400 font-bold text-sm uppercase tracking-wider">Задание</h3>
            </div>
            <p className="text-gray-300 text-sm leading-relaxed">{currentCase.task}</p>
          </div>

          {/* Tables schema */}
          <div className="p-4 flex-1 overflow-y-auto">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-lg">🗄️</span>
              <h3 className="text-white font-bold text-sm uppercase tracking-wider">Таблицы БД</h3>
            </div>
            <div className="flex flex-col gap-3">
              {currentCase.tables.map((table) => (
                <div key={table.name} className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
                  <div className="px-3 py-2 bg-gray-800/50 border-b border-gray-800 flex items-center justify-between">
                    <span className="text-blue-400 font-mono font-bold text-sm">{table.name}</span>
                    <span className="text-gray-600 text-xs">{table.displayName}</span>
                  </div>
                  <div className="p-2">
                    {table.columns.map((col) => (
                      <div key={col.name} className="flex items-center justify-between py-0.5 px-1">
                        <span className="text-gray-300 font-mono text-xs">{col.name}</span>
                        <span className="text-gray-600 font-mono text-xs">{col.type}</span>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={onShowSchema}
                    className="w-full text-xs text-gray-600 hover:text-blue-400 py-1.5 border-t border-gray-800 transition-colors hover:bg-gray-800/30"
                  >
                    Просмотр данных →
                  </button>
                </div>
              ))}
            </div>

            {/* Suspects */}
            <div className="mt-4">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-lg">👤</span>
                <h3 className="text-white font-bold text-sm uppercase tracking-wider">Подозреваемые</h3>
              </div>
              <div className="flex flex-col gap-2">
                {currentCase.suspects.map((s) => (
                  <button
                    key={s.id}
                    onClick={onShowDossier}
                    className="flex items-center gap-3 p-3 bg-gray-900 border border-gray-800 rounded-xl hover:border-blue-700 transition-all text-left group"
                  >
                    <div className="w-10 h-10 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center text-xl flex-shrink-0">
                      {s.emoji}
                    </div>
                    <div className="min-w-0">
                      <div className="text-white text-sm font-medium group-hover:text-blue-300 transition-colors">
                        {s.firstName} {s.lastName}
                      </div>
                      <div className="text-gray-500 text-xs truncate">{s.job} · {s.city}</div>
                    </div>
                    <span className="text-gray-700 group-hover:text-blue-500 ml-auto text-sm">→</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT: SQL Editor + Results */}
        <div className="flex-1 flex flex-col min-h-0">
          {/* SQL Editor */}
          <div className="flex-1 flex flex-col p-4 min-h-0">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="text-lg">💻</span>
                <h3 className="text-white font-bold text-sm uppercase tracking-wider">SQL-Редактор</h3>
                <span className="text-gray-600 text-xs font-mono hidden md:block">Ctrl+Enter для выполнения</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-gray-500 text-xs">Подсказок: {hintsUsed}</span>
              </div>
            </div>

            {/* Editor area */}
            <div className="relative flex-1 min-h-48 max-h-64 rounded-xl overflow-hidden border border-gray-700 bg-gray-950 focus-within:border-blue-600 transition-colors">
              {/* Line numbers */}
              <div className="absolute left-0 top-0 bottom-0 w-10 bg-gray-900/80 border-r border-gray-800 flex flex-col pt-3 pb-3 overflow-hidden pointer-events-none z-10">
                {(sqlInput || ' ').split('\n').map((_, i) => (
                  <div key={i} className="text-gray-700 text-xs font-mono text-right pr-2 leading-6 flex-shrink-0">{i + 1}</div>
                ))}
              </div>
              <textarea
                ref={textareaRef}
                value={sqlInput}
                onChange={(e) => onSqlChange(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="-- Введите SQL запрос здесь&#10;-- Например: SELECT * FROM ..."
                spellCheck={false}
                className="absolute inset-0 w-full h-full bg-transparent text-green-300 font-mono text-sm resize-none outline-none pl-12 pr-4 pt-3 pb-3 leading-6 placeholder-gray-700"
              />
            </div>

            {/* Action buttons */}
            <div className="flex gap-3 mt-3 flex-wrap">
              <button
                onClick={onRun}
                disabled={isRunning || !sqlInput.trim()}
                className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-800 disabled:text-gray-600 text-white font-bold rounded-xl transition-all duration-150 hover:scale-105 active:scale-95 shadow-lg shadow-blue-900/30"
              >
                {isRunning ? (
                  <>
                    <span className="animate-spin">⟳</span>
                    <span>Выполняется...</span>
                  </>
                ) : (
                  <>
                    <span>▶</span>
                    <span>ВЫПОЛНИТЬ</span>
                  </>
                )}
              </button>

              <button
                onClick={onHint}
                className="flex items-center gap-2 px-4 py-2.5 bg-amber-900/40 hover:bg-amber-800/50 text-amber-400 font-medium rounded-xl transition-all border border-amber-900/50 hover:border-amber-700"
              >
                <span>💡</span>
                <span>ПОДСКАЗКА</span>
                {hintsUsed > 0 && (
                  <span className="bg-amber-700/50 text-amber-300 text-xs px-1.5 py-0.5 rounded-full">{hintsUsed}</span>
                )}
              </button>

              <button
                onClick={onClear}
                className="flex items-center gap-2 px-4 py-2.5 bg-gray-800/50 hover:bg-gray-800 text-gray-400 font-medium rounded-xl transition-all border border-gray-700"
              >
                <span>🗑</span>
                <span className="hidden sm:block">ОЧИСТИТЬ</span>
              </button>
            </div>
          </div>

          {/* Results area */}
          <div className="border-t border-gray-800 flex flex-col min-h-0" style={{ maxHeight: '40vh' }}>
            <div className="px-4 py-3 flex items-center gap-2 bg-gray-900/30 border-b border-gray-800 flex-shrink-0">
              <span>📊</span>
              <h3 className="text-white font-bold text-sm uppercase tracking-wider">Результат</h3>
              {queryResult && !queryResult.error && (
                <span className="text-gray-500 text-xs">
                  {queryResult.rowCount} строк{queryResult.rowCount === 1 ? 'а' : queryResult.rowCount < 5 ? 'и' : ''}
                </span>
              )}
            </div>

            {/* Feedback banner */}
            {feedback && feedbackStatus && (
              <div className={`mx-4 mt-3 flex-shrink-0 px-4 py-3 rounded-xl border flex items-start gap-3 ${STATUS_STYLES[feedbackStatus]}`}>
                <span className="text-xl flex-shrink-0">{STATUS_ICONS[feedbackStatus]}</span>
                <p className="text-sm leading-relaxed">{feedback.message}</p>
              </div>
            )}

            {/* Error */}
            {queryResult?.error && (
              <div className="mx-4 mt-3 flex-shrink-0 px-4 py-3 rounded-xl border border-red-800 bg-red-950/40 flex items-start gap-3">
                <span className="text-xl flex-shrink-0">❌</span>
                <div>
                  <p className="text-red-300 text-sm font-bold mb-1">Ошибка SQL</p>
                  <p className="text-red-400 text-xs font-mono">{queryResult.error}</p>
                </div>
              </div>
            )}

            {/* Table */}
            {queryResult && !queryResult.error && queryResult.columns.length > 0 && (
              <div className="flex-1 overflow-auto m-4 rounded-xl border border-gray-800">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-gray-800/80 border-b border-gray-700 sticky top-0">
                      {queryResult.columns.map((col) => (
                        <th key={col} className="px-4 py-2.5 text-left text-xs font-bold text-gray-300 uppercase tracking-wider whitespace-nowrap font-mono">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {queryResult.rows.map((row, i) => (
                      <tr
                        key={i}
                        className={`border-b border-gray-800/50 hover:bg-gray-800/30 transition-colors ${
                          i % 2 === 0 ? 'bg-gray-900/20' : 'bg-transparent'
                        }`}
                      >
                        {queryResult.columns.map((col) => (
                          <td key={col} className="px-4 py-2 text-gray-300 font-mono text-sm whitespace-nowrap">
                            {row[col] === null ? (
                              <span className="text-gray-600 italic">NULL</span>
                            ) : String(row[col])}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Empty state */}
            {!queryResult && (
              <div className="flex-1 flex items-center justify-center text-gray-700 py-8">
                <div className="text-center">
                  <div className="text-4xl mb-3">🖥️</div>
                  <p className="text-sm">Введите SQL запрос и нажмите ВЫПОЛНИТЬ</p>
                  <p className="text-xs mt-1 text-gray-800">или Ctrl+Enter</p>
                </div>
              </div>
            )}

            {queryResult && !queryResult.error && queryResult.rows.length === 0 && (
              <div className="flex-1 flex items-center justify-center text-gray-600 py-8">
                <div className="text-center">
                  <div className="text-3xl mb-2">📭</div>
                  <p className="text-sm">Запрос выполнен, но вернул 0 строк</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
