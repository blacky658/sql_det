import { Case } from '../data/cases';

interface HintModalProps {
  currentCase: Case;
  currentHintLevel: number;
  hintsUsed: number;
  onClose: () => void;
  onNextHint: () => void;
}

export default function HintModal({ currentCase, currentHintLevel, hintsUsed, onClose, onNextHint }: HintModalProps) {
  const maxHints = currentCase.hints.length;
  const visibleHints = currentCase.hints.slice(0, currentHintLevel);
  const hasMore = currentHintLevel < maxHints;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={onClose}>
      <div
        className="bg-amber-950/90 border border-amber-800/60 rounded-2xl w-full max-w-lg shadow-2xl shadow-amber-900/30"
        style={{ backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 27px, rgba(180,130,40,0.1) 28px)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header — sticky note style */}
        <div className="flex items-center justify-between p-5 border-b border-amber-800/40">
          <div className="flex items-center gap-3">
            <span className="text-2xl">💡</span>
            <div>
              <h2 className="text-amber-200 font-black text-lg">Подсказки</h2>
              <p className="text-amber-600 text-xs">
                Использовано подсказок: {hintsUsed} · Штраф: -{Math.min(hintsUsed, 2)} ⭐
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-amber-700 hover:text-amber-300 w-8 h-8 flex items-center justify-center rounded-lg hover:bg-amber-800/30 transition-colors text-xl">✕</button>
        </div>

        <div className="p-5">
          {/* Hints */}
          {currentHintLevel === 0 ? (
            <div className="text-center py-6">
              <div className="text-4xl mb-3">🤔</div>
              <p className="text-amber-300 font-medium">Ещё не запрашивали подсказку</p>
              <p className="text-amber-600 text-sm mt-1">Каждая подсказка снижает рейтинг дела</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {visibleHints.map((hint) => (
                <div key={hint.level} className="bg-amber-900/30 border border-amber-800/40 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-5 h-5 rounded-full bg-amber-700/50 text-amber-300 text-xs flex items-center justify-center font-bold">
                      {hint.level}
                    </span>
                    <span className="text-amber-400 text-xs font-bold uppercase tracking-wider">
                      Подсказка {hint.level}
                    </span>
                  </div>
                  <p className="text-amber-100 text-sm leading-relaxed font-mono">{hint.text}</p>
                </div>
              ))}
            </div>
          )}

          {/* Stars warning */}
          {hintsUsed > 0 && (
            <div className="mt-4 p-3 bg-red-950/30 border border-red-900/40 rounded-xl">
              <p className="text-red-400 text-xs text-center">
                ⚠️ При использовании {hintsUsed >= 3 ? '3+' : hintsUsed >= 1 ? '1–2' : '0'} подсказок: максимум{' '}
                {hintsUsed >= 3 ? '1' : hintsUsed >= 1 ? '2' : '3'} ⭐ за дело
              </p>
            </div>
          )}

          {/* Next hint button */}
          {hasMore && (
            <button
              onClick={onNextHint}
              className="w-full mt-4 py-3 bg-amber-700 hover:bg-amber-600 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2"
            >
              <span>💡</span>
              <span>Следующая подсказка (уровень {currentHintLevel + 1})</span>
            </button>
          )}

          {!hasMore && currentHintLevel > 0 && (
            <div className="mt-4 text-center text-amber-600 text-sm">
              ✓ Все подсказки показаны
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
