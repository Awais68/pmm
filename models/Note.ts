import mongoose, { Schema, Document, Model } from 'mongoose';

export interface INote extends Document {
    userId: mongoose.Types.ObjectId;
    title: string;
    content: string;
    category: 'Ideas' | 'Meetings' | 'Tasks' | 'Research' | 'Project Notes' | 'Other';
    tags: string[];
    aiGenerated: boolean;
    aiStructure?: {
        headings: string[];
        summary?: string;
    };
    deadline?: Date;
    isPinned: boolean;
    isDeleted: boolean;
    deletedAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}

const noteSchema = new Schema<INote>(
    {
        userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
        title: { type: String, required: true },
        content: { type: String, required: true },
        category: {
            type: String,
            enum: ['Ideas', 'Meetings', 'Tasks', 'Research', 'Project Notes', 'Other'],
            default: 'Other'
        },
        tags: [{ type: String }],
        aiGenerated: { type: Boolean, default: false },
        aiStructure: {
            headings: [{ type: String }],
            summary: { type: String },
        },
        deadline: { type: Date },
        isPinned: { type: Boolean, default: false },
        isDeleted: { type: Boolean, default: false },
        deletedAt: { type: Date },
    },
    { timestamps: true }
);

noteSchema.index({ userId: 1, category: 1, createdAt: -1 });
noteSchema.index({ userId: 1, isDeleted: 1 });
noteSchema.index({ userId: 1, isPinned: -1, createdAt: -1 });

export const Note: Model<INote> = mongoose.models.Note || mongoose.model<INote>('Note', noteSchema);
