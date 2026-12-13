import { useState, useEffect } from 'react';
import axios from 'axios';
import { Search } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const API = 'http://localhost:5000/api/somjhota';

const STATUS_BADGES: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    approved: 'bg-blue-100 text-blue-800',
    completed: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
};

const formatDate = (value: string) =>
    new Date(value).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

const getConfig = () => {
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
    return { headers: { Authorization: `Bearer ${userInfo.token}` } };
};

const SomjhotaManagement = () => {
    const { t } = useLanguage();
    const [applications, setApplications] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [savingId, setSavingId] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    useEffect(() => {
        const fetchApplications = async () => {
            try {
                const { data } = await axios.get(API, getConfig());
                setApplications(data);
            } catch (err: any) {
                setError(err.response?.data?.message || 'Failed to fetch Somjhota applications');
            } finally {
                setLoading(false);
            }
        };
        fetchApplications();
    }, []);

    const handleStatus = async (id: string, status: string) => {
        setSavingId(id);
        setError('');
        try {
            const { data } = await axios.put(`${API}/${id}/status`, { status }, getConfig());
            setApplications(prev => prev.map(app => (app._id === id ? { ...app, status: data.status } : app)));
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to update status');
        } finally {
            setSavingId('');
        }
    };

    if (loading) return <div className="text-center p-8">Loading Somjhota Applications...</div>;

    const visible = applications.filter(app =>
        (statusFilter === 'all' || app.status === statusFilter) &&
        [app.party1Name, app.party1Email, app.party2Name, app.party2Email, app.description]
            .join(' ').toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div>
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                        type="text"
                        aria-label="Search applications"
                        placeholder="Search by party or description..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                    />
                </div>
                <select
                    aria-label="Filter by status"
                    value={statusFilter}
                    onChange={e => setStatusFilter(e.target.value)}
                    className="border border-gray-300 rounded-lg px-3 py-2 bg-white"
                >
                    <option value="all">All statuses</option>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="completed">Completed</option>
                    <option value="rejected">Rejected</option>
                </select>
            </div>

            {error && <div className="mb-6 p-3 bg-red-50 text-red-700 rounded border border-red-200">{error}</div>}

            <div className="bg-white rounded-xl shadow overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase">
                        <tr>
                            <th className="px-6 py-3">Date</th>
                            <th className="px-6 py-3">Parties</th>
                            <th className="px-6 py-3">Dispute</th>
                            <th className="px-6 py-3">Status</th>
                            <th className="px-6 py-3">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 text-sm align-top">
                        {visible.map(app => (
                            <tr key={app._id}>
                                <td className="px-6 py-4 whitespace-nowrap text-gray-500">{formatDate(app.createdAt)}</td>
                                <td className="px-6 py-4 space-y-2">
                                    {[1, 2].map(n => (
                                        <div key={n}>
                                            <div className="font-medium text-gray-900">{app[`party${n}Name`]}</div>
                                            <div className="text-xs text-gray-500">{app[`party${n}Email`]}</div>
                                            <div className="text-xs text-gray-500">{app[`party${n}Phone`]}</div>
                                        </div>
                                    ))}
                                </td>
                                <td className="px-6 py-4 max-w-xs">
                                    <div className="font-medium text-gray-900">{t(app.disputeType)}</div>
                                    <p className="text-gray-600 mt-1 whitespace-pre-wrap break-words">{app.description}</p>
                                    {app.preferredTime && <p className="text-xs text-gray-500 mt-2">Preferred time: {app.preferredTime}</p>}
                                    {app.legalDocument && <p className="text-xs text-green-700 mt-1">Agreement saved</p>}
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 text-xs font-bold rounded-full ${STATUS_BADGES[app.status] || 'bg-gray-100 text-gray-600'}`}>
                                        {app.status.toUpperCase()}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap space-x-2">
                                    {app.status === 'pending' && (
                                        <>
                                            <button disabled={savingId === app._id} onClick={() => handleStatus(app._id, 'approved')} className="px-3 py-1 rounded bg-green-600 text-white font-medium hover:bg-green-700 disabled:opacity-50">Approve</button>
                                            <button disabled={savingId === app._id} onClick={() => handleStatus(app._id, 'rejected')} className="px-3 py-1 rounded bg-red-600 text-white font-medium hover:bg-red-700 disabled:opacity-50">Reject</button>
                                        </>
                                    )}
                                    {app.status === 'approved' && (
                                        <button disabled={savingId === app._id} onClick={() => handleStatus(app._id, 'completed')} className="px-3 py-1 rounded bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:opacity-50">Mark Completed</button>
                                    )}
                                    {['rejected', 'completed'].includes(app.status) && (
                                        <button disabled={savingId === app._id} onClick={() => handleStatus(app._id, 'approved')} className="px-3 py-1 rounded bg-gray-100 text-gray-700 font-medium hover:bg-gray-200 disabled:opacity-50">
                                            {app.status === 'rejected' ? 'Approve' : 'Reopen'}
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                        {visible.length === 0 && !error && (
                            <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-500">No applications found.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default SomjhotaManagement;
