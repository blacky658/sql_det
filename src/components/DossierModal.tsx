import { Case } from '../data/cases';

interface DossierModalProps {
  currentCase: Case;
  onClose: () => void;
}

export default function DossierModal({ currentCase, onClose }: DossierModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={onClose}>
      <div
        className="bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-2xl max-h-[80vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-800">
          <div className="flex items-center gap-3">
            <span className="text-2xl">📁</span>
            <div>
              <p className="text-gray-500 text-xs font-mono uppercase tracking-widest">Дело №{currentCase.id} — Конфиденциально</p>
              <h2 className="text-white font-black text-xl">{currentCase.title}</h2>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-600 hover:text-white w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-800 transition-colors text-xl">✕</button>
        </div>

        <div className="p-6">
          {/* Suspects */}
          <div className="mb-6">
            <h3 className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-4 flex items-center gap-2">
              <span>👤</span> Подозреваемые
            </h3>
            <div className="grid gap-4">
              {currentCase.suspects.map((s) => (
                <div key={s.id} className="bg-gray-800/50 border border-gray-700 rounded-xl p-5">
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 rounded-xl bg-gray-700 border border-gray-600 flex items-center justify-center text-3xl flex-shrink-0">
                      {s.emoji}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="text-white font-bold text-lg">{s.firstName} {s.lastName}</h4>
                        <span className="px-2 py-0.5 bg-red-950/50 border border-red-900/50 text-red-400 text-xs rounded-full font-mono">🔴 КОНФИДЕНЦИАЛЬНО</span>
                      </div>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-1 mt-2">
                        <div className="flex items-center gap-2 text-sm">
                          <span className="text-gray-600">🕒</span>
                          <span className="text-gray-400">{s.age} лет</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <span className="text-gray-600">📍</span>
                          <span className="text-gray-400">{s.city}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm col-span-2">
                          <span className="text-gray-600">💼</span>
                          <span className="text-gray-400">{s.job}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Clues */}
                  <div className="mt-4">
                    <p className="text-gray-600 text-xs font-bold uppercase tracking-wider mb-2">Улики</p>
                    <div className="flex flex-col gap-1.5">
                      {s.clues.map((clue, i) => (
                        <div key={i} className="flex items-start gap-2 text-sm">
                          <span className="text-amber-500 mt-0.5 flex-shrink-0">◆</span>
                          <span className="text-gray-300">{clue}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Conceptual hint */}
          <div className="bg-blue-950/30 border border-blue-900/50 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <span>🧠</span>
              <h4 className="text-blue-400 font-bold text-sm">Педагогическая цель</h4>
            </div>
            <p className="text-gray-400 text-sm">
              В этом деле вы изучите: <span className="text-blue-300 font-mono">{currentCase.sqlConcepts}</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
