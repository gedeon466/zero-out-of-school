import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import API from '../services/api';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import AttendanceFormModal from '../components/AttendanceFormModal';

export default function EditStudentAndAttendance() {
  const { id } = useParams();
  const [child, setChild] = useState(null);
  const [loading, setLoading] = useState(true);
  const [attendanceOpen, setAttendanceOpen] = useState(false);

  useEffect(() => {
    const fetchChild = async () => {
      try {
        const res = await API.get(`/children/${id}`);
        setChild(res.data);
      } catch (e) {
        console.error('Failed to fetch child', e);
      } finally {
        setLoading(false);
      }
    };
    fetchChild();
  }, [id]);

  if (loading) {
    return (
      <div className="flex bg-gray-100 min-h-screen">
        <Sidebar />
        <div className="ml-64 w-full">
          <Navbar />
          <div className="p-6">Loading...</div>
        </div>
      </div>
    );
  }

  if (!child) {
    return (
      <div className="flex bg-gray-100 min-h-screen">
        <Sidebar />
        <div className="ml-64 w-full">
          <Navbar />
          <div className="p-6">Student not found.</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex bg-gray-100 min-h-screen">
      <Sidebar />
      <div className="ml-64 w-full">
        <Navbar />
        <div className="p-6">
          <div className="bg-white rounded-lg shadow-lg p-6 max-w-3xl">
            <h1 className="text-2xl font-bold mb-4">Edit Student</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <div className="text-sm text-gray-500">Full Name</div>
                <div className="font-semibold">{child.full_name}</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Gender</div>
                <div className="font-semibold">{child.gender}</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">District</div>
                <div className="font-semibold">{child.district}</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Status</div>
                <div className="font-semibold">{child.status}</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Parent Name</div>
                <div className="font-semibold">{child.parent_name || '—'}</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Parent Phone</div>
                <div className="font-semibold">{child.parent_phone || '—'}</div>
              </div>
            </div>

            <div className="mb-6 text-sm">
              <div className="text-gray-500">Dropout reason</div>
              <div className="font-semibold text-gray-900">{child.dropout_reason || '—'}</div>
            </div>

            <button
              className="bg-blue-700 text-white px-6 py-3 rounded"
              onClick={() => setAttendanceOpen(true)}
            >
              Mark Attendance
            </button>
          </div>
        </div>

        <AttendanceFormModal
          open={attendanceOpen}
          onClose={() => setAttendanceOpen(false)}
          onSubmit={async (payload) => {
            payload.child_id = Number(id);
            try {
              await API.post('/attendance', payload);
              alert('Attendance saved.');
              setAttendanceOpen(false);
              const res = await API.get(`/children/${id}`);
              setChild(res.data);
            } catch (e) {
              console.error(e);
              alert(e?.response?.data?.message || 'Failed to save attendance');
            }
          }}
          loading={false}
        />
      </div>
    </div>
  );
}
