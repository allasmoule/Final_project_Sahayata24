/**
 * In-browser API for demo logins.
 *
 * The demo accounts on the login page have no real JWT, so the backend rejects
 * them. While a demo account is signed in, every axios call to our API is
 * answered from sample data kept in localStorage instead. Changes persist and
 * are shared between the four demo panels (e.g. a case the advocate accepts
 * shows as active for the user). Real logins are never intercepted.
 */
import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { UPDATE_STEPS } from './caseProgress';

const API_BASE = 'http://localhost:5000/api';
const DB_KEY = 'demoDb.v4';
const DAY = 86400000;

type Row = Record<string, any>;
type Collection = 'users' | 'courses' | 'orders' | 'coupons' | 'hirings' | 'withdrawals' | 'somjhota';
type DemoDb = Record<Collection, Row[]>;

const getUserInfo = () => {
    try {
        return JSON.parse(localStorage.getItem('userInfo') || '{}') || {};
    } catch {
        return {};
    }
};

const isDemoSession = () => String(getUserInfo().token || '').startsWith('demo-token-');

// --- Sample data ---

const svg = (markup: string) => `data:image/svg+xml;utf8,${encodeURIComponent(markup)}`;

const avatar = (initials: string, color: string) => svg(
    `<svg xmlns="http://www.w3.org/2000/svg" width="150" height="150"><rect width="150" height="150" fill="${color}"/><text x="75" y="95" font-family="Arial" font-size="56" fill="#fff" text-anchor="middle">${initials}</text></svg>`
);

const thumbnail = (label: string, color: string) => svg(
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="${color}"/><text x="320" y="195" font-family="Arial" font-size="44" font-weight="bold" fill="#fff" text-anchor="middle">${label}</text></svg>`
);

// 24 characters, like a MongoDB ObjectId (the UI shortens order ids on that basis)
const seedId = (kind: string, n: number) => kind + String(n).padStart(24 - kind.length, '0');
const newId = () => Array.from({ length: 24 }, () => Math.floor(Math.random() * 16).toString(16)).join('');

const USER = 'demo-user-001';
const ADVOCATE = 'demo-advocate-001';
const ADMIN = 'demo-admin-001';
const STUDENT = 'demo-student-001';

const SAMPLE_VIDEO = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4';
const lessons = (...titles: string[]) =>
    titles.map((title) => ({ title, videoUrl: SAMPLE_VIDEO, duration: '00:05' }));

const createSeed = (): DemoDb => {
    const now = Date.now();
    const daysAgo = (n: number) => new Date(now - n * DAY).toISOString();
    const u = (n: number) => seedId('a1', n);
    const c = (n: number) => seedId('c1', n);
    const progress = (stage: string, note: string, ago: number, nextInDays?: number) => ({
        _id: newId(), stage, note, createdAt: daysAgo(ago), nextDate: nextInDays && daysAgo(-nextInDays),
    });

    return {
        users: [
            { _id: ADMIN, role: 'admin', name: 'Demo Admin', email: 'admin@sahayata24.com', phone: '01700-000001', location: 'Dhaka', image: avatar('DA', '#7c3aed'), createdAt: daysAgo(200) },
            { _id: USER, role: 'user', name: 'Demo User', email: 'demo@sahayata24.com', phone: '01700-000002', location: 'Dhaka', image: avatar('DU', '#475569'), createdAt: daysAgo(90) },
            { _id: ADVOCATE, role: 'advocate', name: 'Demo Advocate', email: 'advocate@sahayata24.com', phone: '01700-000003', location: 'Dhaka', image: avatar('DA', '#2563eb'), workplace: 'Dhaka Judge Court', barCouncilId: 'DEMO-1001', experience: 7, expertise: ['Property Law', 'Family Law'], details: 'Handles land, property and family matters in the Dhaka courts.', serviceFee: 2500, balance: 8500, createdAt: daysAgo(240) },
            { _id: STUDENT, role: 'student', name: 'Demo Student', email: 'student@sahayata24.com', phone: '01700-000004', location: 'Rajshahi', image: avatar('DS', '#059669'), createdAt: daysAgo(60) },
            { _id: u(1), role: 'advocate', name: 'Farhana Rahman', email: 'farhana@example.com', phone: '01700-000005', location: 'Chattogram', image: avatar('FR', '#db2777'), workplace: 'Chattogram Court', barCouncilId: 'DEMO-1002', experience: 12, expertise: ['Criminal Law'], serviceFee: 4000, balance: 12000, createdAt: daysAgo(140) },
            { _id: u(2), role: 'advocate', name: 'Tanvir Hasan', email: 'tanvir@example.com', phone: '01700-000006', location: 'Sylhet', image: avatar('TH', '#0891b2'), workplace: 'Sylhet Judge Court', barCouncilId: 'DEMO-1003', experience: 5, expertise: ['Corporate Law', 'Contracts'], serviceFee: 5000, balance: 3000, createdAt: daysAgo(80) },
            { _id: u(3), role: 'user', name: 'Karim Ahmed', email: 'karim@example.com', phone: '01700-000007', location: 'Dhaka', image: avatar('KA', '#b45309'), createdAt: daysAgo(200) },
            { _id: u(4), role: 'user', name: 'Nusrat Jahan', email: 'nusrat@example.com', phone: '01700-000008', location: 'Khulna', image: avatar('NJ', '#be123c'), createdAt: daysAgo(190) },
            { _id: u(5), role: 'user', name: 'Rafiqul Islam', email: 'rafiq@example.com', phone: '01700-000009', location: 'Barishal', image: avatar('RI', '#4d7c0f'), createdAt: daysAgo(180) },
            { _id: u(6), role: 'student', name: 'Sadia Islam', email: 'sadia@example.com', phone: '01700-000010', location: 'Dhaka', image: avatar('SI', '#9333ea'), createdAt: daysAgo(20) },
        ],
        courses: [
            { _id: c(1), title: 'Introduction to Bangladesh Law', description: 'How the legal system, courts and basic rights work.', instructor: 'Farhana Rahman', thumbnail: thumbnail('Bangladesh Law', '#1d4ed8'), price: 20, category: 'General', level: 'Beginner', videos: lessons('Course overview', 'Structure of the courts', 'Your basic rights'), createdAt: daysAgo(100) },
            { _id: c(2), title: 'Land & Property Law Basics', description: 'Deeds, mutation, boundaries and common property disputes.', instructor: 'Demo Advocate', thumbnail: thumbnail('Property Law', '#047857'), price: 35, category: 'Property', level: 'Intermediate', videos: lessons('Reading a deed', 'Mutation step by step'), createdAt: daysAgo(80) },
            { _id: c(3), title: 'Family Law Essentials', description: 'Marriage registration, maintenance and guardianship.', instructor: 'Demo Advocate', thumbnail: thumbnail('Family Law', '#be185d'), price: 25, category: 'Family', level: 'Beginner', videos: lessons('Marriage registration', 'Maintenance and guardianship'), createdAt: daysAgo(60) },
            { _id: c(4), title: 'Drafting Business Contracts', description: 'Write and review partnership and service agreements.', instructor: 'Tanvir Hasan', thumbnail: thumbnail('Contracts', '#7c2d12'), price: 50, category: 'Corporate', level: 'Advanced', videos: lessons('Anatomy of a contract', 'Clauses to watch for'), createdAt: daysAgo(40) },
        ],
        orders: [
            { _id: seedId('d1', 100001), user: STUDENT, course: c(1), amountPaid: 20, status: 'Completed', createdAt: daysAgo(30) },
            { _id: seedId('d1', 100002), user: STUDENT, course: c(2), amountPaid: 28, status: 'Completed', createdAt: daysAgo(12) },
            { _id: seedId('d1', 100003), user: u(6), course: c(1), amountPaid: 20, status: 'Completed', createdAt: daysAgo(10) },
            { _id: seedId('d1', 100004), user: u(6), course: c(4), amountPaid: 45, status: 'Completed', createdAt: daysAgo(6) },
            { _id: seedId('d1', 100005), user: USER, course: c(3), amountPaid: 25, status: 'Completed', createdAt: daysAgo(3) },
        ],
        coupons: [
            { _id: seedId('e1', 1), code: 'WELCOME20', discountPercentage: 20, discountAmount: 0, usageLimit: 100, usedCount: 1, isActive: true, expiryDate: new Date(now + 60 * DAY).toISOString(), createdAt: daysAgo(50) },
            { _id: seedId('e1', 2), code: 'LAW5', discountPercentage: 0, discountAmount: 5, usageLimit: null, usedCount: 1, isActive: true, expiryDate: new Date(now + 30 * DAY).toISOString(), createdAt: daysAgo(40) },
            { _id: seedId('e1', 3), code: 'OLD50', discountPercentage: 50, discountAmount: 0, usageLimit: 10, usedCount: 10, isActive: true, expiryDate: daysAgo(15), createdAt: daysAgo(90) },
        ],
        hirings: [
            { _id: seedId('f1', 1), user: USER, advocate: ADVOCATE, caseDetails: 'Land boundary dispute with a neighbour; need the deed and mutation papers checked.', status: 'active', amount: 2500, paymentStatus: 'paid', createdAt: daysAgo(14), progressUpdates: [progress('accepted', 'Case accepted. Please bring the original deed and mutation papers.', 13), progress('documents', 'Deed and mutation papers checked. One survey map is still needed.', 9), progress('filed', 'Legal notice sent to the neighbour. Waiting for the reply.', 3, 7)] },
            { _id: seedId('f1', 2), user: USER, advocate: u(1), caseDetails: 'Advice on filing a general diary (GD) and the next legal steps.', status: 'completed', amount: 4000, paymentStatus: 'paid', createdAt: daysAgo(40), progressUpdates: [progress('accepted', 'Case accepted.', 39), progress('documents', 'Reviewed the incident details and prepared the GD draft.', 38), progress('filed', 'GD filed at the police station. Copy handed over.', 36)] },
            { _id: seedId('f1', 3), user: USER, advocate: u(2), caseDetails: 'Review of a shop rental agreement before signing.', status: 'pending', amount: 5000, paymentStatus: 'pending', createdAt: daysAgo(2) },
            { _id: seedId('f1', 4), user: u(3), advocate: ADVOCATE, caseDetails: 'Inheritance and division of family property among siblings.', status: 'pending', amount: 2500, paymentStatus: 'pending', createdAt: daysAgo(1) },
            { _id: seedId('f1', 5), user: u(4), advocate: ADVOCATE, caseDetails: 'Help with marriage registration and an affidavit.', status: 'completed', amount: 2500, paymentStatus: 'paid', createdAt: daysAgo(35), progressUpdates: [progress('accepted', 'Case accepted.', 34), progress('documents', 'Affidavit drafted and checked.', 32), progress('filed', 'Marriage registration submitted.', 29)] },
            { _id: seedId('f1', 6), user: u(5), advocate: ADVOCATE, caseDetails: 'Property purchase: verify ownership before payment.', status: 'cancelled', amount: 2500, paymentStatus: 'pending', createdAt: daysAgo(20) },
            { _id: seedId('f1', 7), user: u(5), advocate: ADVOCATE, caseDetails: 'Reviewing a partnership agreement for a small business.', status: 'completed', amount: 3500, paymentStatus: 'paid', createdAt: daysAgo(160), progressUpdates: [progress('documents', 'Partnership agreement reviewed and corrections shared.', 155)] },
            { _id: seedId('f1', 8), user: u(3), advocate: ADVOCATE, caseDetails: 'Correcting an ownership error in a land record (khatian).', status: 'completed', amount: 4000, paymentStatus: 'paid', createdAt: daysAgo(130), progressUpdates: [progress('documents', 'Land records collected and checked.', 125), progress('filed', 'Correction application filed.', 118), progress('hearing', 'Hearing held at the land office.', 105)] },
            { _id: seedId('f1', 9), user: u(4), advocate: ADVOCATE, caseDetails: 'Guardianship application for a minor.', status: 'completed', amount: 3000, paymentStatus: 'paid', createdAt: daysAgo(100), progressUpdates: [progress('filed', 'Guardianship application filed.', 94), progress('hearing', 'Hearing finished; order received.', 80)] },
            { _id: seedId('f1', 10), user: u(3), advocate: ADVOCATE, caseDetails: 'Drafting and registering a sale deed for a flat.', status: 'completed', amount: 5000, paymentStatus: 'paid', createdAt: daysAgo(70), progressUpdates: [progress('documents', 'Ownership papers verified.', 66), progress('filed', 'Sale deed registered.', 58)] },
            { _id: seedId('f1', 11), user: u(5), advocate: ADVOCATE, caseDetails: 'Legal notice to a tenant for unpaid rent.', status: 'active', amount: 3500, paymentStatus: 'paid', createdAt: daysAgo(8), progressUpdates: [progress('accepted', 'Case accepted.', 7), progress('documents', 'Rental agreement and unpaid rent records are being checked.', 4, 5)] },
            { _id: seedId('f1', 12), user: u(4), advocate: ADVOCATE, caseDetails: 'Consultation on maintenance after separation.', status: 'pending', amount: 2500, paymentStatus: 'pending', createdAt: daysAgo(3) },
        ],
        somjhota: [
            {
                _id: seedId('91', 1), createdBy: USER, status: 'approved', disputeType: 'dispute.neighbor', preferredTime: 'Friday, 4 PM',
                party1Name: 'Demo User', party1Email: 'demo@sahayata24.com', party1Phone: '01700-000002',
                party2Name: 'Rafiqul Islam', party2Email: 'rafiq@example.com', party2Phone: '01700-000009',
                description: 'Disagreement over a shared boundary wall and who pays for its repair.',
                messages: [
                    { _id: seedId('92', 1), senderName: 'Demo User', senderEmail: 'demo@sahayata24.com', text: 'I suggest we split the repair cost equally.', createdAt: daysAgo(5) },
                    { _id: seedId('92', 2), senderName: 'Rafiqul Islam', senderEmail: 'rafiq@example.com', text: 'That is fine if the wall stays on the surveyed line.', createdAt: daysAgo(4) },
                ],
                createdAt: daysAgo(9),
            },
            {
                _id: seedId('91', 2), createdBy: USER, status: 'pending', disputeType: 'dispute.contract', preferredTime: 'Any weekday morning',
                party1Name: 'Demo User', party1Email: 'demo@sahayata24.com', party1Phone: '01700-000002',
                party2Name: 'Karim Ahmed', party2Email: 'karim@example.com', party2Phone: '01700-000007',
                description: 'A shop renovation was left unfinished after the advance payment.',
                messages: [],
                createdAt: daysAgo(2),
            },
            {
                _id: seedId('91', 3), createdBy: u(4), status: 'completed', disputeType: 'dispute.property', preferredTime: 'Saturday, 11 AM',
                party1Name: 'Nusrat Jahan', party1Email: 'nusrat@example.com', party1Phone: '01700-000008',
                party2Name: 'Demo User', party2Email: 'demo@sahayata24.com', party2Phone: '01700-000002',
                description: 'Return of the security deposit after the end of a flat rental.',
                messages: [
                    { _id: seedId('92', 3), senderName: 'Nusrat Jahan', senderEmail: 'nusrat@example.com', text: 'I have received the deposit. Thank you.', createdAt: daysAgo(30) },
                ],
                legalDocument: {
                    title: 'PROPERTY SETTLEMENT AGREEMENT',
                    content: 'Party 1: Nusrat Jahan\nParty 2: Demo User\n\nParty 2 returns the full security deposit to Party 1. Both parties agree that no further claim remains.',
                    generatedAt: daysAgo(31),
                },
                createdAt: daysAgo(45),
            },
        ],
        withdrawals: [
            { _id: seedId('b1', 1), advocate: ADVOCATE, amount: 1500, method: 'bKash', accountNumber: '01700-000003', status: 'pending', createdAt: daysAgo(1) },
            { _id: seedId('b1', 2), advocate: u(1), amount: 3000, method: 'Bank Transfer', accountNumber: 'DEMO-ACC-002', status: 'pending', createdAt: daysAgo(3) },
            { _id: seedId('b1', 3), advocate: ADVOCATE, amount: 4000, method: 'Nagad', accountNumber: '01700-000003', status: 'completed', createdAt: daysAgo(25) },
            { _id: seedId('b1', 4), advocate: ADVOCATE, amount: 4000, method: 'bKash', accountNumber: '01700-000003', status: 'completed', createdAt: daysAgo(55) },
            { _id: seedId('b1', 5), advocate: ADVOCATE, amount: 2000, method: 'Rocket', accountNumber: '01700-000003', status: 'rejected', createdAt: daysAgo(60) },
            { _id: seedId('b1', 6), advocate: ADVOCATE, amount: 6000, method: 'Bank Transfer', accountNumber: 'DEMO-ACC-001', status: 'completed', createdAt: daysAgo(90) },
        ],
    };
};

const loadDb = (): DemoDb => {
    try {
        const saved = localStorage.getItem(DB_KEY);
        if (saved) return JSON.parse(saved);
    } catch {
        // Unreadable data: start again from the sample data
    }
    return createSeed();
};

// --- Routes (same paths, rules and response shapes as backend/routes) ---

class DemoError extends Error {
    status: number;

    constructor(status: number, message: string) {
        super(message);
        this.status = status;
    }
}

const handle = (db: DemoDb, method: string, path: string, body: Row): unknown => {
    const { _id: meId, role } = getUserInfo();
    const me = db.users.find((x) => x._id === meId);
    const [resource, id, action] = path.split('/').filter(Boolean);
    const route = `${method} ${path}`;

    const adminOnly = () => {
        if (role !== 'admin') throw new DemoError(401, 'Not authorized as an admin');
    };
    const find = (name: Collection, rowId: string, label: string) => {
        const row = db[name].find((x) => x._id === rowId);
        if (!row) throw new DemoError(404, `${label} not found`);
        return row;
    };
    const remove = (name: Collection, rowId: string, label: string) => {
        find(name, rowId, label);
        db[name] = db[name].filter((x) => x._id !== rowId);
        return { message: `${label} removed` };
    };
    const add = (name: Collection, row: Row) => {
        const created = { _id: newId(), ...row, createdAt: new Date().toISOString() };
        db[name].unshift(created);
        return created;
    };
    const join = (rows: Row[], field: string, name: Collection): Row[] =>
        rows.map((row) => ({ ...row, [field]: db[name].find((x) => x._id === row[field]) || null }));
    const newestFirst = (rows: Row[]) => [...rows].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    const priceWithCoupon = (code: string, price: number) => {
        const coupon = db.coupons.find((x) => x.code === String(code).toUpperCase() && x.isActive);
        if (!coupon) throw new DemoError(404, 'Invalid coupon code');
        if (new Date(coupon.expiryDate) < new Date()) throw new DemoError(400, 'Coupon has expired');
        if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) throw new DemoError(400, 'Coupon usage limit reached');
        const discount = coupon.discountPercentage > 0 ? price * (coupon.discountPercentage / 100) : coupon.discountAmount;
        return { coupon, discount, newPrice: Math.max(0, price - discount) };
    };

    // Users
    if (route === 'GET /admin/users') {
        adminOnly();
        return db.users;
    }
    if (path.startsWith('/admin/users/')) {
        adminOnly();
        if (method === 'DELETE') return remove('users', action, 'User');
        if (method === 'PUT') {
            const changes = { ...body };
            if (typeof changes.expertise === 'string') {
                changes.expertise = changes.expertise.split(',').map((s: string) => s.trim());
            }
            return Object.assign(find('users', action, 'User'), changes, { _id: action });
        }
    }

    // Advocates
    if (route === 'GET /advocates') return db.users.filter((x) => x.role === 'advocate');
    if (path === '/advocates/profile') {
        if (!me || me.role !== 'advocate') throw new DemoError(403, 'Not authorized as an advocate');
        if (method === 'PUT') {
            for (const key of ['name', 'phone', 'location', 'experience', 'workplace', 'serviceFee', 'expertise', 'details']) {
                if (body[key] !== undefined) me[key] = body[key];
            }
        }
        return me;
    }

    // Courses
    if (resource === 'courses') {
        if (method === 'GET' && !id) return db.courses.map((course) => ({ ...course, videos: undefined }));
        if (method === 'GET') {
            const course = find('courses', id, 'Course');
            const owned = db.orders.some((o) => o.user === meId && o.course === id);
            return owned || role === 'admin' ? course : { ...course, videos: undefined, isLocked: true };
        }
        adminOnly();
        if (method === 'POST') return add('courses', body);
        if (method === 'PUT') return Object.assign(find('courses', id, 'Course'), body, { _id: id });
        if (method === 'DELETE') return remove('courses', id, 'Course');
    }

    // Orders
    if (route === 'GET /orders/myorders') return join(db.orders.filter((o) => o.user === meId), 'course', 'courses');
    if (route === 'GET /orders') {
        adminOnly();
        return join(join(db.orders, 'user', 'users'), 'course', 'courses');
    }
    if (route === 'POST /orders') {
        const course = find('courses', body.courseId, 'Course');
        if (db.orders.some((o) => o.user === meId && o.course === course._id)) {
            throw new DemoError(400, 'You have already purchased this course');
        }
        let amountPaid = course.price;
        if (body.couponCode) {
            const { coupon, newPrice } = priceWithCoupon(body.couponCode, course.price);
            amountPaid = newPrice;
            coupon.usedCount += 1;
        }
        return add('orders', { user: meId, course: course._id, amountPaid, status: 'Completed' });
    }

    // Coupons
    if (route === 'POST /coupons/apply') {
        const { coupon, discount, newPrice } = priceWithCoupon(body.code, body.originalPrice);
        return { couponCode: coupon.code, originalPrice: body.originalPrice, newPrice, discount };
    }
    if (resource === 'coupons') {
        adminOnly();
        if (method === 'GET') return db.coupons;
        if (method === 'DELETE') return remove('coupons', id, 'Coupon');
        if (method === 'POST') {
            const code = String(body.code).toUpperCase();
            if (db.coupons.some((x) => x.code === code)) throw new DemoError(400, 'Coupon with this code already exists');
            return add('coupons', { ...body, code, usedCount: 0, isActive: true });
        }
    }

    // Hirings
    if (route === 'GET /hirings/all') {
        adminOnly();
        return newestFirst(join(join(db.hirings, 'user', 'users'), 'advocate', 'users'));
    }
    if (route === 'GET /hirings/user') {
        return newestFirst(join(db.hirings.filter((h) => h.user === meId), 'advocate', 'users'));
    }
    if (route === 'GET /hirings/advocate') {
        return newestFirst(join(db.hirings.filter((h) => h.advocate === meId), 'user', 'users'));
    }
    if (route === 'POST /hirings') {
        const advocate = db.users.find((x) => x._id === body.advocateId && x.role === 'advocate');
        // The advocates hard-coded on the home page are not accounts; the backend accepts those the same way
        if (!advocate) return { message: 'Hire request successfully sent (Mock Advocate).' };
        return add('hirings', {
            user: meId,
            advocate: advocate._id,
            caseDetails: body.caseDetails,
            amount: advocate.serviceFee || 0,
            status: 'pending',
            paymentStatus: 'pending',
        });
    }
    if (resource === 'hirings' && method === 'POST' && action === 'progress') {
        const hiring = find('hirings', id, 'Hiring');
        const note = String(body.note || '').trim();
        if (hiring.advocate !== meId) throw new DemoError(403, 'Not authorized to update this hiring');
        if (hiring.status !== 'active') throw new DemoError(400, 'Progress can only be added to active cases');
        if (!UPDATE_STEPS.some((step) => step.key === body.stage) || !note || note.length > 1000) {
            throw new DemoError(400, 'A valid step and an update of up to 1000 characters are required');
        }
        hiring.progressUpdates = [
            ...(hiring.progressUpdates || []),
            { _id: newId(), stage: body.stage, note, nextDate: body.nextDate || undefined, createdAt: new Date().toISOString() },
        ];
        return hiring;
    }
    if (resource === 'hirings' && method === 'PUT') {
        const hiring = find('hirings', id, 'Hiring');
        if (action === 'status' && hiring.advocate === meId) return Object.assign(hiring, { status: body.status });
        if (action === 'pay' && hiring.user === meId) {
            if (hiring.paymentStatus === 'paid') throw new DemoError(400, 'This case is already paid');
            hiring.paymentStatus = 'paid';
            const advocate = db.users.find((x) => x._id === hiring.advocate);
            if (advocate) advocate.balance = (advocate.balance || 0) + hiring.amount;
            return hiring;
        }
        throw new DemoError(403, 'Not authorized to update this hiring');
    }

    // Withdrawals
    if (route === 'GET /withdrawals/all') {
        adminOnly();
        return newestFirst(join(db.withdrawals, 'advocate', 'users'));
    }
    if (route === 'GET /withdrawals/advocate') return newestFirst(db.withdrawals.filter((w) => w.advocate === meId));
    if (route === 'POST /withdrawals') {
        if (!me || me.role !== 'advocate') throw new DemoError(403, 'Not authorized as an advocate');
        const amount = Number(body.amount);
        if (!(amount > 0)) throw new DemoError(400, 'Invalid amount');
        if ((me.balance || 0) < amount) throw new DemoError(400, 'Insufficient balance');
        me.balance -= amount;
        const withdrawal = add('withdrawals', {
            advocate: meId,
            amount,
            method: body.method,
            accountNumber: body.accountNumber,
            status: 'pending',
        });
        return { withdrawal, newBalance: me.balance };
    }
    if (resource === 'withdrawals' && method === 'PUT' && action === 'status') {
        adminOnly();
        const withdrawal = find('withdrawals', id, 'Withdrawal');
        if (body.status === 'rejected' && withdrawal.status !== 'rejected') {
            const advocate = db.users.find((x) => x._id === withdrawal.advocate);
            if (advocate) advocate.balance = (advocate.balance || 0) + withdrawal.amount;
        }
        return Object.assign(withdrawal, { status: body.status });
    }

    // Somjhota (mediation)
    if (resource === 'somjhota') {
        const { name, email } = getUserInfo();
        const isParty = (app: Row) => app.createdBy === meId || app.party1Email === email || app.party2Email === email;

        if (route === 'GET /somjhota/my') return newestFirst(db.somjhota.filter(isParty));
        if (route === 'GET /somjhota') {
            adminOnly();
            return newestFirst(join(db.somjhota, 'createdBy', 'users'));
        }
        if (route === 'POST /somjhota') return add('somjhota', { ...body, createdBy: meId, status: 'pending', messages: [] });

        const application = find('somjhota', id, 'Application');
        if (method === 'PUT' && action === 'status') {
            adminOnly();
            return Object.assign(application, { status: body.status || application.status });
        }
        if (!isParty(application)) throw new DemoError(403, 'Not authorized for this application');
        if (method === 'POST' && action === 'messages') {
            if (application.status !== 'approved') throw new DemoError(400, 'Chat is only available for approved applications');
            application.messages.push({ _id: newId(), senderName: name, senderEmail: email, text: body.text, createdAt: new Date().toISOString() });
            return application;
        }
        if (method === 'PUT' && action === 'document') {
            application.legalDocument = { title: body.title, content: body.content, generatedAt: new Date().toISOString() };
            return application;
        }
    }

    throw new DemoError(404, 'This feature is not available in demo mode');
};

const demoAdapter = async (config: InternalAxiosRequestConfig) => {
    const reply = (status: number, data: unknown) => ({ data, status, statusText: '', headers: {}, config, request: null });
    const method = (config.method || 'get').toUpperCase();
    const path = (config.url || '').slice(API_BASE.length);
    const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data || {};

    try {
        const db = loadDb();
        // Copied so that components never share objects with the store
        const data = JSON.parse(JSON.stringify(handle(db, method, path, body)));
        localStorage.setItem(DB_KEY, JSON.stringify(db));
        return reply(200, data);
    } catch (err) {
        if (!(err instanceof DemoError)) throw err;
        throw new AxiosError(err.message, AxiosError.ERR_BAD_REQUEST, config, null, reply(err.status, { message: err.message }));
    }
};

axios.interceptors.request.use((config) => {
    const url = config.url || '';
    if (isDemoSession() && url.startsWith(`${API_BASE}/`) && !url.startsWith(`${API_BASE}/auth/`)) {
        config.adapter = demoAdapter;
    }
    return config;
});
