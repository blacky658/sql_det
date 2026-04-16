export default function LoadingOverlay({ message = 'Инициализация SQL движка...' }: { message?: string }) {
  return (
    <div className="fixed inset-0 z-[100] bg-gray-950/90 backdrop-blur flex items-center justify-center">
      <div className="flex flex-col items-center gap-5">
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 rounded-full border-4 border-gray-800" />
          <div className="absolute inset-0 rounded-full border-4 border-blue-500 border-t-transparent animate-spin" />
          <div className="absolute inset-2 rounded-full bg-gray-950 flex items-center justify-center">
            <span className="text-lg">🔍</span>
          </div>
        </div>
        <div className="text-center">
          <p className="text-white font-bold">Детектив Данных</p>
          <p className="text-gray-500 text-sm mt-1">{message}</p>
        </div>
      </div>
    </div>
  );
}
