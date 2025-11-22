import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IMilkRecord extends Document {
    userId: mongoose.Types.ObjectId;
    date: Date;
    liters: number;
    ratePerLiter: number;
    totalAmount: number;
    category: 'buffalo' | 'cow' | 'baby';
    notes?: string;
    createdAt: Date;
    updatedAt: Date;
}

const milkRecordSchema = new Schema<IMilkRecord>(
    {
        userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
        date: { type: Date, required: true },
        liters: { type: Number, required: true },
        ratePerLiter: { type: Number, required: true },
        totalAmount: { type: Number, required: true },
        category: { type: String, enum: ['buffalo', 'cow', 'baby'], default: 'buffalo' },
        notes: { type: String },
    },
    { timestamps: true }
);

milkRecordSchema.index({ userId: 1, date: -1 });
milkRecordSchema.index({ userId: 1, category: 1, date: -1 });

export const MilkRecord: Model<IMilkRecord> =
    mongoose.models.MilkRecord || mongoose.model<IMilkRecord>('MilkRecord', milkRecordSchema);
