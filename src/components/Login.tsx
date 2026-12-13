import React, { useState } from 'react';
import axios from 'axios';
import { getPanel } from '../utils/panel';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const { data } = await axios.post('http://localhost:5000/api/auth/login', {
                email,
                password,
            });

            localStorage.setItem('userInfo', JSON.stringify(data));
            window.location.hash = `#${getPanel(data.role)?.route || 'home'}`;
            window.location.reload();
        } catch (err: any) {
            setError(err.response?.data?.message || 'Login failed');
        }
    };

    const handleDemoLogin = (role: 'user' | 'advocate' | 'admin' | 'student' = 'user') => {
        const demoUsers = {
            user: {
                _id: 'demo-user-001',
                name: 'Demo User',
                email: 'demo@sahayata24.com',
                role: 'user',
                token: 'demo-token-user',
            },
            advocate: {
                _id: 'demo-advocate-001',
                name: 'Demo Advocate',
                email: 'advocate@sahayata24.com',
                role: 'advocate',
                token: 'demo-token-advocate',
            },
            admin: {
                _id: 'demo-admin-001',
                name: 'Demo Admin',
                email: 'admin@sahayata24.com',
                role: 'admin',
                token: 'demo-token-admin',
            },
            student: {
                _id: 'demo-student-001',
                name: 'Demo Student',
                email: 'student@sahayata24.com',
                role: 'student',
                token: 'demo-token-student',
            },
        };

        localStorage.setItem('userInfo', JSON.stringify(demoUsers[role]));
        window.location.hash = `#${getPanel(role)?.route || 'home'}`;
        window.location.reload();
    };

    return (
        <div className="min-h-[80vh] flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-xl shadow-md">
                <div>
                    <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                        Sign in to your account
                    </h2>
                </div>
                <form className="mt-8 space-y-6" onSubmit={handleLogin}>
                    {error && <div className="text-red-500 text-center text-sm">{error}</div>}
                    <div className="rounded-md shadow-sm -space-y-px">
                        <div>
                            <input
                                id="email-address"
                                name="email"
                                type="email"
                                required
                                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                                placeholder="Email address"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                        <div>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                required
                                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                    </div>

                    <div>
                        <button
                            type="submit"
                            className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                        >
                            Sign in
                        </button>
                    </div>

                    <div className="pt-2 border-t border-gray-200">
                        <p className="text-xs text-center text-gray-500 mb-2">Quick Demo Login</p>
                        <div className="grid grid-cols-2 gap-2">
                            <button
                                type="button"
                                onClick={() => handleDemoLogin('user')}
                                className="w-full py-2 px-3 border border-emerald-600 text-xs font-medium rounded-md text-emerald-700 bg-emerald-50 hover:bg-emerald-100 focus:outline-none"
                            >
                                Demo User
                            </button>
                            <button
                                type="button"
                                onClick={() => handleDemoLogin('advocate')}
                                className="w-full py-2 px-3 border border-indigo-600 text-xs font-medium rounded-md text-indigo-700 bg-indigo-50 hover:bg-indigo-100 focus:outline-none"
                            >
                                Demo Advocate
                            </button>
                            <button
                                type="button"
                                onClick={() => handleDemoLogin('student')}
                                className="w-full py-2 px-3 border border-amber-600 text-xs font-medium rounded-md text-amber-700 bg-amber-50 hover:bg-amber-100 focus:outline-none"
                            >
                                Demo Student
                            </button>
                            <button
                                type="button"
                                onClick={() => handleDemoLogin('admin')}
                                className="w-full py-2 px-3 border border-purple-600 text-xs font-medium rounded-md text-purple-700 bg-purple-50 hover:bg-purple-100 focus:outline-none"
                            >
                                Demo Admin
                            </button>
                        </div>
                    </div>
                    <div className="text-center text-sm">
                        <a href="#register" className="font-medium text-blue-600 hover:text-blue-500">
                            Don't have an account? Register
                        </a>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Login;
