import { useEffect, useState } from 'react';
import { FiMail, FiEye, FiSend } from 'react-icons/fi';
import API from '../services/api';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import ParentLetterPreviewModal from '../components/ParentLetterPreviewModal';

export default function ParentLetters() {
  const [letters, setLetters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedLetter, setSelectedLetter] = useState(null);
  const [generating, setGenerating] = useState(false);

  const fetchLetters = async () => {
    try {
      const res = await API.get('/parent-letters');
      setLetters(res.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLetters();
  }, []);

  const handleGenerateAll = async () => {
    setGenerating(true);
    try {
      const res = await API.post('/parent-letters/generate-for-absences');
      const count = res.data?.generated || 0;
      alert(`Generated ${count} new parent letter(s) using AI.`);
      fetchLetters();
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to generate letters');
    } finally {
      setGenerating(false);
    }
  };

  const handleBulkSend = async () => {
    if (!confirm('Send all draft letters to parents?')) return;
    try {
      const res = await API.post('/parent-letters/send-all-drafts');
      alert(`Sent ${res.data?.sent || 0} letter(s).`);
      fetchLetters();
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to send letters');
    }
  };

  return (
    <div className="flex bg-gray-100 min-h-screen">
      <Sidebar />
      <div className="ml-64 w-full">
        <Navbar />
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold">AI Parent Letters</h1>
              <p className="text-sm text-gray-500 mt-1">
                Auto-generated letters for absent students. Preview before sending.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleGenerateAll}
                disabled={generating}
                className="flex items-center gap-2 bg-blue-700 text-white px-4 py-2 rounded-lg disabled:opacity-50"
              >
                <FiMail size={16} />
                {generating ? 'Generating…' : 'Generate for Absences'}
              </button>
              <button
                onClick={handleBulkSend}
                className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg"
              >
                <FiSend size={16} />
                Send All Drafts
              </button>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow overflow-x-auto">
            <table className="w-full">
              <thead className="bg-blue-700 text-white">
                <tr>
                  <th className="p-3 text-left">Student</th>
                  <th className="p-3 text-left">Parent</th>
                  <th className="p-3 text-left">Absence Date</th>
                  <th className="p-3 text-left">Status</th>
                  <th className="p-3 text-left">Created</th>
                  <th className="p-3 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6} className="p-3 text-center text-gray-500">Loading…</td>
                  </tr>
                ) : letters.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-gray-400">
                      No letters yet. Mark attendance as absent to trigger AI letter generation,
                      or click &quot;Generate for Absences&quot;.
                    </td>
                  </tr>
                ) : (
                  letters.map((l) => (
                    <tr key={l.id} className="border-b hover:bg-gray-50">
                      <td className="p-3">{l.student_name}</td>
                      <td className="p-3">{l.parent_name || '—'}</td>
                      <td className="p-3">{l.absence_date}</td>
                      <td className="p-3">
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                          l.status === 'sent'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {l.status}
                        </span>
                      </td>
                      <td className="p-3 text-sm text-gray-500">
                        {new Date(l.created_at).toLocaleDateString()}
                      </td>
                      <td className="p-3">
                        <button
                          onClick={() => setSelectedLetter(l)}
                          className="flex items-center gap-1 text-blue-700 hover:underline text-sm"
                        >
                          <FiEye size={14} />
                          Preview
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <ParentLetterPreviewModal
          open={!!selectedLetter}
          letter={selectedLetter}
          onClose={() => setSelectedLetter(null)}
          onRefresh={() => {
            fetchLetters();
            setSelectedLetter(null);
          }}
        />
      </div>
    </div>
  );
}
