interface MenuScreenProps {
  onNewGame: () => void;
  onContinue: () => void;
  hasSave: boolean;
  totalCompleted: number;
  totalStars: number;
}

export default function MenuScreen({ onNewGame, onContinue, hasSave, totalCompleted, totalStars }: MenuScreenProps) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden"
      style={{ backgroundColor: '#030712' }}
    >
      {/* Background image */}
      <div className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: 'url(/images/detective-bg.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-gray-950/80 via-gray-950/60 to-gray-950/90" />

      {/* Animated background grid */}
      <div className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: 'linear-gradient(rgba(59,130,246,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.5) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      {/* Glowing orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-900/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-amber-900/20 rounded-full blur-3xl pointer-events-none" />

      {/* Main card */}
      <div className="relative z-10 flex flex-col items-center gap-10 px-6">

        {/* Logo */}
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="w-28 h-28 rounded-2xl bg-gradient-to-br from-blue-600 to-blue-900 flex items-center justify-center shadow-2xl shadow-blue-900/50 border border-blue-700/50">
              <span className="text-6xl">🔍</span>
            </div>
            <div className="absolute -top-2 -right-2 w-8 h-8 bg-amber-500 rounded-full flex items-center justify-center border-2 border-gray-950">
              <span className="text-xs font-bold text-gray-950">SQL</span>
            </div>
          </div>

          <div className="text-center">
            <h1 className="text-5xl font-black text-white tracking-tight">
              ДЕТЕКТИВ
              <span className="text-blue-400"> ДАННЫХ</span>
            </h1>
            <p className="text-gray-400 mt-2 text-lg tracking-widest uppercase font-mono">
              SQL · Расследование · Обучение
            </p>
          </div>
        </div>

        {/* Stats bar (if has save) */}
        {hasSave && (
          <div className="flex gap-6 bg-gray-900/80 border border-gray-800 rounded-xl px-8 py-4 backdrop-blur">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-400">{totalCompleted}<span className="text-gray-600">/6</span></div>
              <div className="text-xs text-gray-500 uppercase tracking-wider">Дел раскрыто</div>
            </div>
            <div className="w-px bg-gray-800" />
            <div className="text-center">
              <div className="text-2xl font-bold text-amber-400">{totalStars}<span className="text-gray-600">/18</span></div>
              <div className="text-xs text-gray-500 uppercase tracking-wider">Звёзд собрано</div>
            </div>
            <div className="w-px bg-gray-800" />
            <div className="text-center">
              <div className="text-2xl font-bold text-green-400">{Math.round((totalCompleted / 6) * 100)}%</div>
              <div className="text-xs text-gray-500 uppercase tracking-wider">Прогресс</div>
            </div>
          </div>
        )}

        {/* Buttons */}
        <div className="flex flex-col gap-4 w-72">
          <button
            onClick={onNewGame}
            className="group relative w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold text-lg rounded-xl transition-all duration-200 shadow-lg shadow-blue-900/50 hover:shadow-blue-700/50 hover:scale-105 active:scale-95 border border-blue-500/50"
          >
            <span className="flex items-center justify-center gap-3">
              <span>📂</span>
              <span>НОВОЕ ДЕЛО</span>
            </span>
          </button>

          {hasSave && (
            <button
              onClick={onContinue}
              className="w-full py-4 bg-gray-800 hover:bg-gray-700 text-white font-bold text-lg rounded-xl transition-all duration-200 border border-gray-700 hover:border-gray-600 hover:scale-105 active:scale-95"
            >
              <span className="flex items-center justify-center gap-3">
                <span>▶️</span>
                <span>ПРОДОЛЖИТЬ</span>
              </span>
            </button>
          )}

          <button
            onClick={() => {
              if (confirm('Сбросить весь прогресс?')) {
                localStorage.removeItem('detectiveGameProgress');
                window.location.reload();
              }
            }}
            className="w-full py-3 text-gray-600 hover:text-gray-400 font-medium text-sm rounded-xl transition-all duration-200 hover:bg-gray-900/50"
          >
            Сбросить прогресс
          </button>
        </div>

        {/* Tagline */}
        <p className="text-gray-600 text-sm text-center max-w-sm">
          Ты — детектив-стажёр. Каждое дело требует SQL-запроса.<br/>
          Учись через расследование.
        </p>
      </div>

      {/* Version */}
      <div className="absolute bottom-4 text-gray-800 text-xs font-mono">
        v1.0 · Детектив Данных · SQL Обучение
      </div>
    </div>
  );
}
