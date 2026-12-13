import mongoose from 'mongoose';

const requiredText = { type: String, required: true, trim: true };

const messageSchema = new mongoose.Schema({
    senderName: requiredText,
    senderEmail: requiredText,
    text: requiredText,
}, { timestamps: true });

const legalDocumentSchema = new mongoose.Schema({
    title: requiredText,
    content: { type: String, required: true },
    generatedAt: { type: Date, default: Date.now },
}, { _id: false });

const somjhotaSchema = new mongoose.Schema({
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    party1Name: requiredText,
    party1Email: requiredText,
    party1Phone: requiredText,
    party2Name: requiredText,
    party2Email: requiredText,
    party2Phone: requiredText,
    disputeType: {
        type: String,
        enum: ['dispute.family', 'dispute.property', 'dispute.business', 'dispute.contract', 'dispute.neighbor', 'dispute.other'],
        required: true,
    },
    preferredTime: {
        type: String,
    },
    description: requiredText,
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected', 'completed'],
        default: 'pending',
    },
    messages: [messageSchema],
    legalDocument: legalDocumentSchema,
}, { timestamps: true });

const Somjhota = mongoose.model('Somjhota', somjhotaSchema);

export default Somjhota;
