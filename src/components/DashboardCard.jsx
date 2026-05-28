const variants = {
  blue: 'from-blue-600 to-blue-700',
  teal: 'from-teal-600 to-cyan-600',
  purple: 'from-purple-600 to-purple-700',
  orange: 'from-orange-500 to-orange-600',
};

export default function DashboardCard({ title, value, subtitle, icon: Icon, variant = 'blue', progress, onClick }) {
  return (
    <button
      onClick={onClick}
      className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 text-left hover:shadow-md transition w-full"
    >
      <div className="flex items-center justify-between">
        <div
          className={`w-10 h-10 rounded-xl bg-gradient-to-br ${variants[variant] || variants.blue} flex items-center justify-center text-white`}
        >
          {Icon && <Icon size={20} />}
        </div>
      </div>

      <div className="mt-4">
        <div className="text-2xl font-bold text-gray-900">{value ?? '—'}</div>
        <div className="text-sm font-medium text-gray-600 mt-1">{title}</div>
        {subtitle && <div className="text-xs text-gray-400 mt-0.5">{subtitle}</div>}
      </div>

      {progress != null && (
        <div className="mt-3">
          <div className="h-1.5 w-full rounded-full bg-gray-100 overflow-hidden">
            <div
              className={`h-full bg-gradient-to-r ${variants[variant]} transition-[width] duration-500`}
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          </div>
        </div>
      )}
    </button>
  );
}
