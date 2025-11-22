import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ITask extends Document {
    userId: mongoose.Types.ObjectId;
    title: string;
    description?: string;
    deadline: Date;
    priority: 'low' | 'medium' | 'high';
    status: 'pending' | 'done' | 'overdue';
    category: string;
    isMonthlyRepeating: boolean;
    repeatDay?: number; // Day of month (1-31)
    completedAt?: Date;
    autoCarried: boolean;
    originalDeadline?: Date;
    isDeleted: boolean;
    deletedAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}

const taskSchema = new Schema<ITask>(
    {
        userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
        title: { type: String, required: true },
        description: { type: String },
        deadline: { type: Date, required: true },
        priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
        status: { type: String, enum: ['pending', 'done', 'overdue'], default: 'pending' },
        category: { type: String, default: 'General' },
        isMonthlyRepeating: { type: Boolean, default: false },
        repeatDay: { type: Number, min: 1, max: 31 },
        completedAt: { type: Date },
        autoCarried: { type: Boolean, default: false },
        originalDeadline: { type: Date },
        isDeleted: { type: Boolean, default: false },
        deletedAt: { type: Date },
    },
    { timestamps: true }
);

taskSchema.index({ userId: 1, status: 1, deadline: 1 });
taskSchema.index({ userId: 1, isDeleted: 1 });

export const Task: Model<ITask> = mongoose.models.Task || mongoose.model<ITask>('Task', taskSchema);
