import { useState } from 'react';
import { FiX, FiSend, FiRefreshCw } from 'react-icons/fi';
import API from '../services/api';

export default function ParentLetterPreviewModal({ open, letter, onClose, onRefresh }) {
  const [sending, setSending] = useState(false);
  const [regenerating, setRegenerating] = useState(false);

  if (!open || !letter) return null;

  const handleSend = async () => {
    setSending(true);
    try {
      await API.post(`/parent-letters/${letter.id}/send`);
      alert('Letter sent successfully (SMS/Email mock).');
      onRefresh();
      onClose();
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to send letter');
    } finally {
      setSending(false);
    }
  };

  const handleRegenerate = async () => {
    setRegenerating(true);
    try {
      await API.post(`/parent-letters/${letter.id}/regenerate`);
      alert('Letter regenerated with AI.');
      onRefresh();
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to regenerate letter');
    } finally {
      setRegenerating(false);
    }
  };

  const statusColors = {
    draft: 'bg-yellow-100 text-yellow-800',
    sent: 'bg-green-100 text-green-800',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl p-6 relative max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
          <FiX size={20} />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <h2 className="text-lg font-bold">Parent Letter Preview</h2>
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[letter.status] || 'bg-gray-100 text-gray-600'}`}>
            {letter.status}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm mb-4">
          <div>
            <span className="text-gray-500">Student:</span>{' '}
            <span className="font-medium">{letter.student_name}</span>
          </div>
          <div>
            <span className="text-gray-500">Parent:</span>{' '}
            <span className="font-medium">{letter.parent_name || '—'}</span>
          </div>
          <div>
            <span className="text-gray-500">Absence Date:</span>{' '}
            <span className="font-medium">{letter.absence_date}</span>
          </div>
          <div>
            <span className="text-gray-500">Generated:</span>{' '}
            <span className="font-medium">{new Date(letter.created_at).toLocaleString()}</span>
          </div>
        </div>

        <div className="bg-gray-50 border rounded-lg p-4 whitespace-pre-wrap text-sm leading-relaxed text-gray-800">
          {letter.body}
        </div>

        <div className="flex items-center gap-3 mt-6">
          {letter.status === 'draft' && (
            <>
              <button
                onClick={handleSend}
                disabled={sending}
                className="flex items-center gap-2 bg-green-600 text-white px-5 py-2.5 rounded-lg disabled:opacity-50"
              >
                <FiSend size={16} />
                {sending ? 'Sending…' : 'Send to Parent'}
              </button>
              <button
                onClick={handleRegenerate}
                disabled={regenerating}
                className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-lg disabled:opacity-50"
              >
                <FiRefreshCw size={16} />
                {regenerating ? 'Regenerating…' : 'Regenerate with AI'}
              </button>
            </>
          )}
          <button onClick={onClose} className="ml-auto text-sm text-gray-500 hover:text-gray-700">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
