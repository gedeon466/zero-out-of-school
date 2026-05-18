import { useEffect, useState } from 'react';
import API from '../services/api';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';

export default function TotalChildren() {
  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await API.get('/children');
        setChildren(res.data || []);
      } catch (e) {
        console.error(e);
        alert(e?.response?.data?.message || 'Failed to load children');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="flex bg-gray-100 min-h-screen">
      <Sidebar />

      <div className="ml-64 w-full">
        <Navbar />

        <div className="p-6">
          <h1 className="text-2xl font-bold mb-6">Total Children</h1>

          <div className="bg-white rounded-lg shadow overflow-x-auto">
            <table className="w-full">
              <thead className="bg-blue-700 text-white">
                <tr>
                  <th className="p-3">Name</th>
                  <th className="p-3">Gender</th>
                  <th className="p-3">District</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={4} className="p-3 text-center text-gray-500">
                      Loading...
                    </td>
                  </tr>
                ) : (
                  children.map((child) => (
                    <tr key={child.id} className="border-b">
                      <td className="p-3">{child.full_name}</td>
                      <td className="p-3">{child.gender}</td>
                      <td className="p-3">{child.district}</td>
                      <td className="p-3">{child.status}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

