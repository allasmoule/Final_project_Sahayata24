import mongoose from 'mongoose';

// Steps an advocate can report; "completed" comes from the hiring status
export const PROGRESS_STAGES = ['accepted', 'documents', 'filed', 'hearing'];

const hiringSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    advocate: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    caseDetails: {
        type: String,
        required: true,
    },
    attachedFiles: [{
        type: String, // Store base64 strings or URLs
    }],
    status: {
        type: String,
        enum: ['pending', 'active', 'completed', 'cancelled'],
        default: 'pending',
    },
    amount: {
        type: Number,
        default: 0,
    },
    paymentStatus: {
        type: String,
        enum: ['pending', 'paid'],
        default: 'pending',
    },
    progressUpdates: [{
        stage: { type: String, enum: PROGRESS_STAGES, required: true },
        note: { type: String, required: true, trim: true, maxlength: 1000 },
        nextDate: { type: Date },
        createdAt: { type: Date, default: Date.now },
    }],
}, { timestamps: true });

const Hiring = mongoose.model('Hiring', hiringSchema);

export default Hiring;
