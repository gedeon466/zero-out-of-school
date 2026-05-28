import { FiAlertTriangle } from 'react-icons/fi';

export default function AttendanceCard({ latestAbsences = [], onClick }) {
  return (
    <button
      onClick={onClick}
      className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 text-left hover:shadow-md transition w-full"
    >
      <div className="flex items-center justify-between">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center text-white">
          <FiAlertTriangle size={20} />
        </div>
      </div>

      <div className="mt-4">
        <div className="text-2xl font-bold text-gray-900">{latestAbsences.length}</div>
        <div className="text-sm font-medium text-gray-600 mt-1">Recent Absences</div>
        <div className="text-xs text-gray-400 mt-0.5">Click to mark attendance</div>
      </div>

      {latestAbsences.length > 0 && (
        <ul className="mt-3 space-y-1 text-xs text-gray-500">
          {latestAbsences.slice(0, 3).map((a, i) => (
            <li key={i} className="truncate">
              {a.full_name} — {a.date}
            </li>
          ))}
        </ul>
      )}
    </button>
  );
}
