import React, { useState } from 'react';
import axios from 'axios';
import { CalendarDays, Check } from 'lucide-react';
import { CASE_STEPS, UPDATE_STEPS, formatCaseDate, progressPercent, stepsReached } from '../utils/caseProgress';

interface CaseProgressProps {
    hiring: any;
    /** Given only in the advocate panel: shows the update form and is called after an update is saved */
    onUpdated?: () => Promise<void> | void;
}

const CaseProgress = ({ hiring, onUpdated }: CaseProgressProps) => {
    const updates: any[] = hiring.progressUpdates || [];
    const latest = updates[updates.length - 1];
    const reached = stepsReached(hiring);
    const percent = progressPercent(hiring);

    const [stage, setStage] = useState(latest?.stage || UPDATE_STEPS[0].key);
    const [note, setNote] = useState('');
    const [nextDate, setNextDate] = useState('');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError('');
        try {
            const { token } = JSON.parse(localStorage.getItem('userInfo') || '{}');
            await axios.post(
                `http://localhost:5000/api/hirings/${hiring._id}/progress`,
                { stage, note, nextDate },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setNote('');
            setNextDate('');
            await onUpdated?.();
        } catch (err) {
            setError((axios.isAxiosError(err) && err.response?.data?.message) || 'Could not save the update. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="text-sm">
            {hiring.status === 'cancelled' ? (
                <p className="text-red-700">This case was cancelled.</p>
            ) : (
                <>
                    <div className="flex justify-between mb-2">
                        <span className="font-semibold text-gray-900">
                            {reached === 0 ? 'Waiting for the advocate to accept' : CASE_STEPS[reached - 1].label}
                        </span>
                        <span className="font-bold text-blue-700">{percent}%</span>
                    </div>
                    <div role="progressbar" aria-label="Case progress" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full transition-all ${percent === 100 ? 'bg-green-500' : 'bg-blue-600'}`} style={{ width: `${percent}%` }} />
                    </div>
                    <ol className="flex flex-col sm:flex-row gap-2 mt-3">
                        {CASE_STEPS.map((step, index) => (
                            <li key={step.key} className={`flex-1 flex items-center gap-1.5 text-xs ${index < reached ? 'text-gray-900 font-medium' : 'text-gray-500'}`}>
                                <span className={`w-5 h-5 flex-shrink-0 rounded-full flex items-center justify-center ${index < reached ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'}`}>
                                    {index < reached ? <Check className="w-3 h-3" /> : index + 1}
                                </span>
                                {step.label}
                            </li>
                        ))}
                    </ol>
                    {hiring.status === 'active' && latest?.nextDate && (
                        <p className="mt-4 flex items-center text-blue-800 bg-blue-50 rounded px-3 py-2">
                            <CalendarDays className="w-4 h-4 mr-2" /> Next date: <strong className="ml-1">{formatCaseDate(latest.nextDate)}</strong>
                        </p>
                    )}
                </>
            )}

            {onUpdated && hiring.status === 'active' && (
                <form onSubmit={handleSubmit} className="mt-4 p-4 bg-white border rounded-lg grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="font-medium text-gray-700">
                        Current step
                        <select value={stage} onChange={(e) => setStage(e.target.value)} className="mt-1 w-full p-2 border rounded-lg bg-white font-normal">
                            {UPDATE_STEPS.map((step) => <option key={step.key} value={step.key}>{step.label}</option>)}
                        </select>
                    </label>
                    <label className="font-medium text-gray-700">
                        Next date (optional)
                        <input type="date" value={nextDate} onChange={(e) => setNextDate(e.target.value)} className="mt-1 w-full p-2 border rounded-lg font-normal" />
                    </label>
                    <label className="font-medium text-gray-700 sm:col-span-2">
                        Update for the client
                        <textarea rows={2} required maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} placeholder="What has been done, and what happens next?" className="mt-1 w-full p-2 border rounded-lg font-normal" />
                    </label>
                    {error && <p role="alert" className="sm:col-span-2 text-red-700">{error}</p>}
                    <button type="submit" disabled={saving || !note.trim()} className="sm:col-span-2 sm:justify-self-start bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed">
                        {saving ? 'Saving...' : 'Save Progress'}
                    </button>
                </form>
            )}
            {onUpdated && hiring.status === 'pending' && (
                <p className="mt-4 text-gray-600">Accept the case to start posting progress updates.</p>
            )}

            {updates.length > 0 && (
                <div className="mt-4">
                    <h4 className="font-semibold text-gray-900 mb-2">Updates</h4>
                    <ul className="space-y-3 border-l-2 border-blue-100 pl-4">
                        {[...updates].reverse().map((update) => (
                            <li key={update._id}>
                                <p className="text-xs text-gray-500">
                                    {formatCaseDate(update.createdAt)} · {CASE_STEPS.find((step) => step.key === update.stage)?.label}
                                </p>
                                <p className="text-gray-700 whitespace-pre-wrap break-words">{update.note}</p>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
};

export default CaseProgress;
