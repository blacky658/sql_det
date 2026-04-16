import { Case } from '../data/cases';

interface SchemaModalProps {
  currentCase: Case;
  onClose: () => void;
}

export default function SchemaModal({ currentCase, onClose }: SchemaModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={onClose}>
      <div
        className="bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-4xl max-h-[85vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-800 sticky top-0 bg-gray-900 z-10">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🗄️</span>
            <div>
              <p className="text-gray-500 text-xs font-mono uppercase tracking-widest">База данных</p>
              <h2 className="text-white font-black text-lg">Просмотр таблиц</h2>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-600 hover:text-white w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-800 transition-colors text-xl">✕</button>
        </div>

        <div className="p-5 flex flex-col gap-6">
          {currentCase.tables.map((table) => (
            <div key={table.name} className="border border-gray-800 rounded-xl overflow-hidden">
              {/* Table header */}
              <div className="px-4 py-3 bg-gray-800/60 border-b border-gray-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-blue-400 font-mono font-black text-base">{table.name}</span>
                  <span className="text-gray-600 text-sm">{table.displayName}</span>
                </div>
                <span className="text-gray-600 text-xs font-mono">{table.rows.length} записей</span>
              </div>

              {/* Data table */}
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-800/30 border-b border-gray-800">
                      {table.columns.map((col) => (
                        <th key={col.name} className="px-4 py-2.5 text-left">
                          <div className="text-xs font-bold text-gray-300 font-mono uppercase tracking-wider">{col.name}</div>
                          <div className="text-xs text-gray-600 font-mono">{col.type}</div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {table.rows.map((row, i) => (
                      <tr key={i} className={`border-b border-gray-800/40 hover:bg-gray-800/20 ${i % 2 === 0 ? '' : 'bg-gray-900/30'}`}>
                        {table.columns.map((col) => (
                          <td key={col.name} className="px-4 py-2 text-gray-300 font-mono text-sm whitespace-nowrap">
                            {row[col.name] === null || row[col.name] === undefined ? (
                              <span className="text-gray-600 italic">NULL</span>
                            ) : String(row[col.name])}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}

          {/* SQL Schema hint */}
          <div className="bg-gray-800/30 border border-gray-800 rounded-xl p-4">
            <p className="text-gray-500 text-xs font-mono uppercase tracking-wider mb-3">SQL конструкции этого дела</p>
            <div className="bg-gray-950 rounded-lg p-3 font-mono text-sm text-green-300">
              {currentCase.sqlConcepts}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
