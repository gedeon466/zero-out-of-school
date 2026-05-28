import { FiHome, FiUsers, FiUserPlus, FiCheckSquare, FiMail, FiLogOut } from 'react-icons/fi';
import { useLocation } from 'react-router-dom';

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: FiHome },
  { to: '/total-children', label: 'All Children', icon: FiUsers },
  { to: '/add-child', label: 'Add Child', icon: FiUserPlus },
  { to: '/attendance', label: 'Attendance', icon: FiCheckSquare },
  { to: '/parent-letters', label: 'Parent Letters', icon: FiMail },
];

export default function Sidebar() {
  const { pathname } = useLocation();

  const handleLogout = () => {
    localStorage.removeItem('token');
    window.location.href = '/';
  };

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-blue-800 text-white flex flex-col">
      <div className="p-6 text-xl font-bold tracking-wide border-b border-blue-700">
        ZOS School
      </div>

      <nav className="flex-1 mt-4 space-y-1 px-3">
        {links.map((l) => {
          const Icon = l.icon;
          const active = pathname === l.to;
          return (
            <a
              key={l.to}
              href={l.to}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${
                active ? 'bg-blue-700 text-white' : 'text-blue-200 hover:bg-blue-700/50'
              }`}
            >
              <Icon size={18} />
              {l.label}
            </a>
          );
        })}
      </nav>

      <button
        onClick={handleLogout}
        className="flex items-center gap-3 px-7 py-4 text-sm text-blue-200 hover:text-white border-t border-blue-700"
      >
        <FiLogOut size={18} />
        Logout
      </button>
    </aside>
  );
}
