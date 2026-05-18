import { useState } from 'react';
import API from '../services/api';

export default function Register() {
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleRegister = async (e) => {
        e.preventDefault();

        try {
            await API.post('/auth/register', {
                full_name: fullName,
                email,
                password,
                role: 'user'
            });

            alert('Account created. Please login.');
            window.location.href = '/';
        } catch (error) {
            const message =
                error?.response?.data?.message ||
                error?.response?.data?.error ||
                'Registration failed';
            alert(message);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <form
                onSubmit={handleRegister}
                className="bg-white p-8 rounded-xl shadow-xl w-96"
            >
                <h1 className="text-3xl font-bold text-center mb-6">
                    Create Account
                </h1>

                <input
                    type="text"
                    placeholder="Full name"
                    className="w-full border p-3 mb-4 rounded"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                />

                <input
                    type="email"
                    placeholder="Email"
                    className="w-full border p-3 mb-4 rounded"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                <input
                    type="password"
                    placeholder="Password"
                    className="w-full border p-3 mb-4 rounded"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />

                <button className="bg-blue-700 text-white w-full py-3 rounded">
                    Register
                </button>

                <div className="text-center mt-4 text-sm">
                    Already have an account?{' '}
                    <a
                        href="/"
                        className="text-blue-700 hover:underline"
                    >
                        Login
                    </a>
                </div>
            </form>
        </div>
    );
}

