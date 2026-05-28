import { useEffect, useState } from 'react';
import { FiX } from 'react-icons/fi';
import API from '../services/api';

export default function AttendanceFormModal({ open, onClose, onSubmit, loading }) {
  const [children, setChildren] = useState([]);
  const [childId, setChildId] = useState('');
  const [date, setDate] = useState('');
  const [status, setStatus] = useState('present');

  useEffect(() => {
    if (open) {
      API.get('/children')
        .then((res) => setChildren(res.data || []))
        .catch(() => {});
      setDate(new Date().toISOString().slice(0, 10));
    }
  }, [open]);

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ child_id: Number(childId), date, status });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
          <FiX size={20} />
        </button>

        <h2 className="text-lg font-bold mb-4">Mark Attendance</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <select
            className="w-full border p-3 rounded"
            value={childId}
            onChange={(e) => setChildId(e.target.value)}
            required
          >
            <option value="">Select Student</option>
            {children.map((c) => (
              <option key={c.id} value={c.id}>
                {c.full_name}
              </option>
            ))}
          </select>

          <input
            type="date"
            className="w-full border p-3 rounded"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />

          <select
            className="w-full border p-3 rounded"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="present">Present</option>
            <option value="absent">Absent</option>
          </select>

          <button
            type="submit"
            disabled={loading}
            className="bg-blue-700 text-white w-full py-3 rounded disabled:opacity-50"
          >
            {loading ? 'Saving…' : 'Save Attendance'}
          </button>
        </form>
      </div>
    </div>
  );
}
