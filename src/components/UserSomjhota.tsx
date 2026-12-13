import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Scale, Plus, X, MessageCircle, FileText, Send } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import SomjhotaForm from './SomjhotaForm';
import DocumentGenerator from './DocumentGenerator';

const API = 'http://localhost:5000/api/somjhota';

const STATUS_BADGES: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    approved: 'bg-blue-100 text-blue-800',
    completed: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
};

const formatDate = (value: string) =>
    new Date(value).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

const getUserInfo = () => JSON.parse(localStorage.getItem('userInfo') || '{}');
const getConfig = () => ({ headers: { Authorization: `Bearer ${getUserInfo().token}` } });

const Party = ({ label, name, email, phone }: { label: string; name: string; email: string; phone: string }) => (
    <div className="bg-gray-50 rounded-lg p-4 text-sm">
        <p className="text-xs font-semibold text-gray-500 uppercase mb-1">{label}</p>
        <p className="font-bold text-gray-900">{name}</p>
        <p className="text-gray-600 break-words">{email}</p>
        <p className="text-gray-600">{phone}</p>
    </div>
);

const Chat = ({ application, onUpdate }: { application: any; onUpdate: (app: any) => void }) => {
    const [text, setText] = useState('');
    const [error, setError] = useState('');
    const [sending, setSending] = useState(false);
    const myEmail = getUserInfo().email;

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!text.trim()) return;
        setSending(true);
        setError('');
        try {
            const { data } = await axios.post(`${API}/${application._id}/messages`, { text: text.trim() }, getConfig());
            setText('');
            onUpdate(data);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Message could not be sent. Please try again.');
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="border rounded-lg mt-4">
            <div className="max-h-72 overflow-y-auto p-4 space-y-3">
                {application.messages.length === 0 && <p className="text-sm text-gray-500 text-center">No messages yet.</p>}
                {application.messages.map((message: any, index: number) => {
                    const mine = message.senderEmail === myEmail;
                    return (
                        <div key={message._id || index} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[80%] rounded-lg px-4 py-2 text-sm ${mine ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-800'}`}>
                                <p className="text-xs font-semibold opacity-80">
                                    {mine ? 'You' : message.senderName} · {formatDate(message.createdAt)}
                                </p>
                                <p className="whitespace-pre-wrap break-words">{message.text}</p>
                            </div>
                        </div>
                    );
                })}
            </div>
            {error && <p className="px-4 pb-2 text-sm text-red-600">{error}</p>}
            {application.status === 'approved' && (
                <form onSubmit={handleSend} className="border-t p-3 flex gap-2">
                    <input
                        type="text"
                        aria-label="Message"
                        placeholder="Write a message..."
                        value={text}
                        onChange={e => setText(e.target.value)}
                        className="flex-1 min-w-0 border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button type="submit" disabled={sending || !text.trim()} className="bg-blue-600 text-white px-4 rounded-lg flex items-center disabled:bg-gray-400">
                        <Send className="w-4 h-4 mr-2" /> Send
                    </button>
                </form>
            )}
        </div>
    );
};

const UserSomjhota = () => {
    const { t } = useLanguage();
    const [applications, setApplications] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [openChatId, setOpenChatId] = useState('');
    const [documentApp, setDocumentApp] = useState<any | null>(null);

    useEffect(() => {
        const fetchApplications = async () => {
            try {
                const { data } = await axios.get(`${API}/my`, getConfig());
                setApplications(data);
            } catch (err: any) {
                setError(err.response?.data?.message || 'Could not load your Somjhota applications.');
            } finally {
                setLoading(false);
            }
        };
        fetchApplications();
    }, []);

    const handleUpdate = (updated: any) =>
        setApplications(prev => prev.map(app => (app._id === updated._id ? updated : app)));

    const handleCreated = (created: any) => {
        setApplications(prev => [created, ...prev]);
        setIsFormOpen(false);
        setNotice(t('somjhota.successMessage'));
        window.scrollTo(0, 0);
    };

    if (loading) return <div className="text-center p-12 text-xl">Loading Somjhota...</div>;

    return (
        <div>
            <div className="mb-6 flex flex-wrap gap-4 justify-between items-end">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Somjhota (সমঝোতা)</h1>
                    <p className="text-gray-600">Apply for mediation and follow your applications</p>
                </div>
                <button
                    onClick={() => { setIsFormOpen(!isFormOpen); setNotice(''); }}
                    className="bg-blue-600 text-white px-4 py-2 rounded shadow hover:bg-blue-700 flex items-center"
                >
                    {isFormOpen ? <><X className="w-4 h-4 mr-2" /> Close Form</> : <><Plus className="w-4 h-4 mr-2" /> New Application</>}
                </button>
            </div>

            {notice && <div className="mb-6 p-3 bg-green-50 text-green-800 rounded border border-green-200">{notice}</div>}
            {error && <div className="mb-6 p-3 bg-red-50 text-red-700 rounded border border-red-200">{error}</div>}

            {isFormOpen && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8">
                    <SomjhotaForm onSubmitted={handleCreated} />
                </div>
            )}

            {applications.length === 0 && !error && !isFormOpen && (
                <div className="bg-white p-12 rounded-xl border border-dashed border-gray-300 text-center">
                    <Scale className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-medium text-gray-700 mb-2">No Somjhota Applications Yet</h3>
                    <p className="text-gray-500">Start a new application to settle a dispute through mediation.</p>
                </div>
            )}

            <div className="space-y-6">
                {applications.map(app => (
                    <div key={app._id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <div className="flex justify-between items-start gap-4 mb-4">
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">{t(app.disputeType)}</h3>
                                <p className="text-sm text-gray-500">
                                    Applied: {formatDate(app.createdAt)}
                                    {app.preferredTime && <> · Preferred time: {app.preferredTime}</>}
                                </p>
                            </div>
                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${STATUS_BADGES[app.status] || 'bg-gray-100 text-gray-600'}`}>
                                {app.status.toUpperCase()}
                            </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                            <Party label="Party 1" name={app.party1Name} email={app.party1Email} phone={app.party1Phone} />
                            <Party label="Party 2" name={app.party2Name} email={app.party2Email} phone={app.party2Phone} />
                        </div>
                        <p className="text-sm text-gray-700 whitespace-pre-wrap">{app.description}</p>

                        {app.status === 'pending' && (
                            <p className="mt-4 text-sm text-yellow-800 bg-yellow-50 rounded p-3">
                                Waiting for approval. Chat and the agreement document open once the application is approved.
                            </p>
                        )}

                        {['approved', 'completed'].includes(app.status) && (
                            <>
                                <div className="flex flex-wrap gap-3 border-t border-gray-100 pt-4 mt-4">
                                    <button
                                        onClick={() => setOpenChatId(openChatId === app._id ? '' : app._id)}
                                        className="flex items-center text-sm font-bold bg-blue-50 text-blue-700 hover:bg-blue-100 px-4 py-2 rounded"
                                    >
                                        <MessageCircle className="w-4 h-4 mr-2" /> Messages ({app.messages.length})
                                    </button>
                                    <button
                                        onClick={() => setDocumentApp(app)}
                                        className="flex items-center text-sm font-bold bg-green-50 text-green-700 hover:bg-green-100 px-4 py-2 rounded"
                                    >
                                        <FileText className="w-4 h-4 mr-2" /> {app.legalDocument ? 'View Agreement' : 'Create Agreement'}
                                    </button>
                                </div>
                                {openChatId === app._id && <Chat application={app} onUpdate={handleUpdate} />}
                            </>
                        )}
                    </div>
                ))}
            </div>

            {documentApp && (
                <DocumentGenerator application={documentApp} onClose={() => setDocumentApp(null)} onSaveSuccess={handleUpdate} />
            )}
        </div>
    );
};

export default UserSomjhota;
