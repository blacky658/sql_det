import { CASES, Case } from '../data/cases';
import { CaseProgress } from '../store/gameStore';

interface CaseSelectScreenProps {
  progress: CaseProgress[];
  onSelect: (c: Case) => void;
  onBack: () => void;
  isUnlocked: (id: number) => boolean;
}

function Stars({ count, max = 3 }: { count: number; max?: number }) {
  return (
    <div className="flex gap-1">
      {Array.from({ length: max }).map((_, i) => (
        <span key={i} className={`text-lg ${i < count ? 'text-amber-400' : 'text-gray-700'}`}>★</span>
      ))}
    </div>
  );
}

const DIFFICULTY_COLORS = {
  1: 'text-green-400 border-green-900 bg-green-950/50',
  2: 'text-amber-400 border-amber-900 bg-amber-950/50',
  3: 'text-red-400 border-red-900 bg-red-950/50',
};

const DIFFICULTY_LABELS = {
  1: 'Начинающий',
  2: 'Средний',
  3: 'Эксперт',
};

const CASE_ICONS = ['💰', '🖼️', '🏨', '🏦', '🔍', '🕵️'];

export default function CaseSelectScreen({ progress, onSelect, onBack, isUnlocked }: CaseSelectScreenProps) {
  const totalCompleted = progress.filter((p) => p.completed).length;

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col">
      {/* Header */}
      <div className="border-b border-gray-800 bg-gray-900/80 backdrop-blur px-6 py-4 flex items-center gap-4">
        <button
          onClick={onBack}
          className="text-gray-400 hover:text-white transition-colors flex items-center gap-2 text-sm"
        >
          ← Назад
        </button>
        <div className="flex-1">
          <h2 className="text-white font-bold text-lg">Выбор дела</h2>
          <p className="text-gray-500 text-sm">Раскрыто: {totalCompleted} из {CASES.length} дел</p>
        </div>
        {/* Progress bar */}
        <div className="w-40">
          <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-600 to-blue-400 rounded-full transition-all duration-500"
              style={{ width: `${(totalCompleted / CASES.length) * 100}%` }}
            />
          </div>
          <p className="text-xs text-gray-600 mt-1 text-right">{Math.round((totalCompleted / CASES.length) * 100)}%</p>
        </div>
      </div>

      {/* Cases grid */}
      <div className="flex-1 p-6 md:p-10">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {CASES.map((c, idx) => {
            const unlocked = isUnlocked(c.id);
            const prog = progress.find((p) => p.caseId === c.id)!;
            const diffColor = DIFFICULTY_COLORS[c.difficulty];

            return (
              <button
                key={c.id}
                onClick={() => unlocked && onSelect(c)}
                disabled={!unlocked}
                className={`
                  relative flex flex-col gap-4 p-6 rounded-2xl border text-left
                  transition-all duration-200
                  ${unlocked
                    ? 'bg-gray-900 border-gray-800 hover:border-blue-700 hover:bg-gray-800/80 hover:scale-102 hover:shadow-xl hover:shadow-blue-900/20 cursor-pointer'
                    : 'bg-gray-950 border-gray-900 cursor-not-allowed opacity-60'
                  }
                  ${prog.completed ? 'border-l-4 border-l-green-700' : ''}
                `}
              >
                {/* Lock overlay */}
                {!unlocked && (
                  <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-gray-950/60 backdrop-blur-sm">
                    <div className="text-center">
                      <div className="text-3xl mb-2">🔒</div>
                      <p className="text-gray-500 text-xs">Раскройте дело {c.id - 1}</p>
                    </div>
                  </div>
                )}

                {/* Case number + icon */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gray-800 flex items-center justify-center text-2xl border border-gray-700">
                      {CASE_ICONS[idx]}
                    </div>
                    <div>
                      <div className="text-xs text-gray-600 font-mono uppercase tracking-wider">Дело №{c.id}</div>
                      <div className="text-white font-bold text-base leading-tight">{c.title}</div>
                    </div>
                  </div>
                  {prog.completed && (
                    <div className="w-7 h-7 rounded-full bg-green-900/50 border border-green-700 flex items-center justify-center flex-shrink-0">
                      <span className="text-green-400 text-sm">✓</span>
                    </div>
                  )}
                </div>

                {/* Subtitle */}
                <p className="text-gray-500 text-sm leading-relaxed">{c.subtitle}</p>

                {/* SQL concepts */}
                <div className="bg-gray-950/50 rounded-lg px-3 py-2 border border-gray-800">
                  <span className="text-xs text-gray-600 font-mono">SQL: </span>
                  <span className="text-xs text-blue-400 font-mono">{c.sqlConcepts}</span>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between">
                  <div className={`px-2 py-1 rounded-md border text-xs font-medium ${diffColor}`}>
                    {DIFFICULTY_LABELS[c.difficulty]}
                  </div>
                  {prog.completed ? (
                    <Stars count={prog.stars} />
                  ) : (
                    <div className="flex gap-1">
                      {Array.from({ length: c.difficulty }).map((_, i) => (
                        <span key={i} className="text-gray-700 text-lg">★</span>
                      ))}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
