import { useState } from 'react';
import API from '../services/api';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';

export default function AddChild() {
    const [formData, setFormData] = useState({
        full_name: '',
        gender: '',
        district: '',
        parent_name: '',
        date_of_birth: '',
        dropout_reason: ''
    });


    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const payload = {
                full_name: formData.full_name,
                dob: formData.date_of_birth,
                gender: formData.gender,
                district: formData.district,
                parent_name: formData.parent_name,
                dropout_reason: formData.dropout_reason,
            };

            await API.post('/children', payload);

            alert('Child Added Successfully');
        } catch (error) {
            console.error(error);
            alert('Error Adding Child');
        }
    };

    return (
        <div className="flex bg-gray-100 min-h-screen">
            <Sidebar />

            <div className="ml-64 w-full">
                <Navbar />

                <div className="p-6">
                    <div className="bg-white p-6 rounded-lg shadow-lg max-w-2xl">
                        <h1 className="text-2xl font-bold mb-6">
                            Register Child
                        </h1>

                        <form onSubmit={handleSubmit}>
                            <input
                                type="text"
                                name="full_name"
                                placeholder="Full Name"
                                className="w-full border p-3 mb-4 rounded"
                                onChange={handleChange}
                                value={formData.full_name}
                            />

                            <select
                                name="gender"
                                className="w-full border p-3 mb-4 rounded"
                                onChange={handleChange}
                                value={formData.gender}
                            >
                                <option value="">Select Gender</option>
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                            </select>

                            <input
                                type="date"
                                name="date_of_birth"
                                placeholder="Date of Birth"
                                className="w-full border p-3 mb-4 rounded"
                                onChange={handleChange}
                                value={formData.date_of_birth}
                            />

                            <input
                                type="text"
                                name="district"
                                placeholder="District / Address"
                                className="w-full border p-3 mb-4 rounded"
                                onChange={handleChange}
                                value={formData.district}
                            />

                            <input
                                type="text"
                                name="parent_name"
                                placeholder="Parent Name"
                                className="w-full border p-3 mb-4 rounded"
                                onChange={handleChange}
                                value={formData.parent_name}
                            />

                            <textarea
                                name="dropout_reason"
                                placeholder="Dropout Reason"
                                className="w-full border p-3 mb-4 rounded"
                                onChange={handleChange}
                                value={formData.dropout_reason}
                            />

                            <button className="bg-blue-700 text-white px-6 py-3 rounded">
                                Save Child
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}