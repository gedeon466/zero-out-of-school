import { FiUser } from 'react-icons/fi';

export default function Navbar() {
  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6">
      <div className="text-sm text-gray-500">Zero Out Of School System</div>
      <div className="flex items-center gap-2 text-sm text-gray-700">
        <FiUser size={18} />
        <span>Admin</span>
      </div>
    </header>
  );
}
