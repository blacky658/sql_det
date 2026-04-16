import { useState } from 'react';

const SQL_SNIPPETS = [
  { label: 'SELECT', code: 'SELECT * FROM TableName' },
  { label: 'WHERE', code: "WHERE column = 'value'" },
  { label: 'AND/OR', code: 'WHERE col1 = 1 AND col2 = 2' },
  { label: 'INNER JOIN', code: 'INNER JOIN Table2 ON t1.id = t2.fk' },
  { label: 'LEFT JOIN', code: 'LEFT JOIN Table2 ON t1.id = t2.fk' },
  { label: 'BETWEEN', code: "WHERE col BETWEEN 'a' AND 'b'" },
  { label: 'LIKE', code: "WHERE col LIKE 'text%'" },
  { label: 'IS NULL', code: 'WHERE col IS NULL' },
  { label: 'DISTINCT', code: 'SELECT DISTINCT col FROM T' },
  { label: 'ORDER BY', code: 'ORDER BY col DESC' },
];

interface SqlReferenceProps {
  onInsert: (code: string) => void;
}

export default function SqlReference({ onInsert }: SqlReferenceProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="border border-gray-800 rounded-xl overflow-hidden bg-gray-900/40">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-gray-800/30 transition-colors"
      >
        <div className="flex items-center gap-2">
          <span className="text-sm">📚</span>
          <span className="text-gray-400 text-xs font-bold uppercase tracking-wider">SQL Справочник</span>
        </div>
        <span className="text-gray-600 text-xs">{expanded ? '▲' : '▼'}</span>
      </button>

      {expanded && (
        <div className="border-t border-gray-800 p-3">
          <p className="text-gray-600 text-xs mb-2">Нажмите для вставки в редактор:</p>
          <div className="flex flex-wrap gap-1.5">
            {SQL_SNIPPETS.map((s) => (
              <button
                key={s.label}
                onClick={() => onInsert(s.code)}
                title={s.code}
                className="px-2.5 py-1 bg-gray-800 hover:bg-blue-900/50 border border-gray-700 hover:border-blue-700 text-gray-300 hover:text-blue-300 text-xs font-mono rounded-lg transition-all"
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
