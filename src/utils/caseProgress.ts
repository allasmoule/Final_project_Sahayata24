/** The steps a case goes through. The first and last follow the case status; the advocate picks the ones between. */
export const CASE_STEPS = [
    { key: 'accepted', label: 'Case Accepted' },
    { key: 'documents', label: 'Documents Review' },
    { key: 'filed', label: 'Filed / Notice Sent' },
    { key: 'hearing', label: 'Hearing / Negotiation' },
    { key: 'completed', label: 'Completed' },
];

/** Steps an advocate can choose when posting an update (same list as backend/models/Hiring.js) */
export const UPDATE_STEPS = CASE_STEPS.slice(0, -1);

/** Number of steps reached, from 0 (not accepted yet) to CASE_STEPS.length (completed) */
export const stepsReached = (hiring: any): number => {
    if (hiring.status === 'completed') return CASE_STEPS.length;
    if (hiring.status !== 'active') return 0;
    const updates = hiring.progressUpdates || [];
    const latest = updates[updates.length - 1];
    return latest ? CASE_STEPS.findIndex((step) => step.key === latest.stage) + 1 : 1;
};

export const progressPercent = (hiring: any) => Math.round((stepsReached(hiring) / CASE_STEPS.length) * 100);

export const formatCaseDate = (value?: string) =>
    value ? new Date(value).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
