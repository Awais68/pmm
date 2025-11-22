import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IOfficeTask extends Document {
    userId: mongoose.Types.ObjectId;
    title: string;
    description?: string;
    project: string;
    priority: 'low' | 'medium' | 'high';
    status: 'todo' | 'in-progress' | 'review' | 'completed';
    progress: number; // 0-100
    deadline?: Date;
    assignedTo?: string;
    tags: string[];
    isDeleted: boolean;
    deletedAt?: Date;
    completedAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}

const officeTaskSchema = new Schema<IOfficeTask>(
    {
        userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
        title: { type: String, required: true },
        description: { type: String },
        project: { type: String, required: true },
        priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
        status: {
            type: String,
            enum: ['todo', 'in-progress', 'review', 'completed'],
            default: 'todo'
        },
        progress: { type: Number, min: 0, max: 100, default: 0 },
        deadline: { type: Date },
        assignedTo: { type: String },
        tags: [{ type: String }],
        isDeleted: { type: Boolean, default: false },
        deletedAt: { type: Date },
        completedAt: { type: Date },
    },
    { timestamps: true }
);

officeTaskSchema.index({ userId: 1, status: 1, deadline: 1 });
officeTaskSchema.index({ userId: 1, project: 1 });
officeTaskSchema.index({ userId: 1, isDeleted: 1 });

export const OfficeTask: Model<IOfficeTask> =
    mongoose.models.OfficeTask || mongoose.model<IOfficeTask>('OfficeTask', officeTaskSchema);
