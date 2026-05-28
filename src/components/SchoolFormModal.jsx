import { useState } from 'react';
import { FiX } from 'react-icons/fi';

export default function SchoolFormModal({ open, onClose, onSubmit, loading }) {
  const [name, setName] = useState('');
  const [district, setDistrict] = useState('');

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ name, district });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
          <FiX size={20} />
        </button>

        <h2 className="text-lg font-bold mb-4">Add School</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="School Name"
            className="w-full border p-3 rounded"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="District"
            className="w-full border p-3 rounded"
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-700 text-white w-full py-3 rounded disabled:opacity-50"
          >
            {loading ? 'Saving…' : 'Save School'}
          </button>
        </form>
      </div>
    </div>
  );
}
