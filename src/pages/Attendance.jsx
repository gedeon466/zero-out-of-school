import { useEffect, useState } from 'react';
import API from '../services/api';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';

export default function Attendance() {
  const [children, setChildren] = useState([]);
  const [records, setRecords] = useState([]);
  const [selectedChild, setSelectedChild] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [status, setStatus] = useState('present');
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState(null);

  const fetchData = async () => {
    try {
      const [childRes, absenceRes] = await Promise.all([
        API.get('/children'),
        API.get('/attendance/latest-absences'),
      ]);
      setChildren(childRes.data);
      setRecords(absenceRes.data);
    } catch (e) {
      console.error('Failed to load data', e);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedChild) return alert('Please select a student');
    setLoading(true);

    try {
      const res = await API.post('/attendance', {
        child_id: Number(selectedChild),
        date,
        status,
      });

      if (res.data.letterGenerated) {
        const child = children.find((c) => c.id === Number(selectedChild));
        const letters = await API.get('/parent-letters');
        const latest = letters.data.find(
          (l) => l.child_id === Number(selectedChild) && l.absence_date === date
        );

        setGenerated({
          type: 'letter',
          name: child?.full_name || 'Student',
          parent: child?.parent_name || '',
          body: latest?.body || 'Letter generated successfully.',
          letterId: latest?.id,
        });
      } else {
        alert('Attendance saved successfully!');
      }

      setSelectedChild('');
      setStatus('present');
      fetchData();
    } catch (e) {
      console.error(e);
      alert(e?.response?.data?.message || 'Failed to save attendance');
    } finally {
      setLoading(false);
    }
  };

  const handleSendLetter = async () => {
    if (!generated?.letterId) return;
    try {
      await API.post(`/parent-letters/${generated.letterId}/send`);
      alert('Letter sent to parent successfully!');
      setGenerated(null);
    } catch (e) {
      console.error(e);
      alert('Failed to send letter');
    }
  };

  return (
    <div className="flex bg-gray-100 min-h-screen">
      <Sidebar />
      <div className="ml-64 w-full">
        <Navbar />
        <div className="p-6">
          <h1 className="text-2xl font-bold mb-6">Attendance</h1>

          <div className="bg-white rounded-lg shadow p-6 max-w-xl mb-8">
            <h2 className="text-lg font-semibold mb-4">Mark Attendance</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Student</label>
                <select
                  value={selectedChild}
                  onChange={(e) => setSelectedChild(e.target.value)}
                  className="w-full border rounded px-3 py-2"
                >
                  <option value="">Select Student</option>
                  {children.map((c) => (
                    <option key={c.id} value={c.id}>{c.full_name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full border rounded px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full border rounded px-3 py-2"
                >
                  <option value="present">Present</option>
                  <option value="absent">Absent</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="bg-blue-700 text-white px-6 py-2 rounded hover:bg-blue-800 disabled:opacity-50"
              >
                {loading ? 'Saving...' : 'Save Attendance'}
              </button>
            </form>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold mb-4">Recent Absences</h2>
            {records.length === 0 ? (
              <p className="text-gray-500">No recent absences recorded.</p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-blue-700 text-white">
                    <th className="px-4 py-2 text-left">Student</th>
                    <th className="px-4 py-2 text-left">Date</th>
                    <th className="px-4 py-2 text-left">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((r) => (
                    <tr key={r.id} className="border-b">
                      <td className="px-4 py-2">{r.full_name}</td>
                      <td className="px-4 py-2">{r.date}</td>
                      <td className="px-4 py-2">
                        <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs font-medium">
                          {r.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {generated && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg w-11/12 max-w-2xl max-h-[80vh] overflow-y-auto">
              <h2 className="text-xl font-bold mb-2">
                Generated Letter for {generated.name}
              </h2>
              {generated.parent && (
                <p className="text-sm text-gray-500 mb-4">Parent: {generated.parent}</p>
              )}
              <div className="bg-gray-50 p-4 rounded border whitespace-pre-wrap text-sm mb-4">
                {generated.body}
              </div>
              <div className="flex gap-3">
                <button
                  onClick={handleSendLetter}
                  className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                >
                  Send to Parent
                </button>
                <button
                  onClick={() => setGenerated(null)}
                  className="bg-gray-200 text-gray-700 px-4 py-2 rounded hover:bg-gray-300"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
