import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IDiaperLog {
    timestamp: Date;
    type: 'wet' | 'dirty' | 'both';
    notes?: string;
}

export interface IFeedingLog {
    timestamp: Date;
    type: 'milk' | 'solid' | 'both';
    amount?: string;
    notes?: string;
}

export interface ISleepLog {
    startTime: Date;
    endTime?: Date;
    duration?: number; // in minutes
    notes?: string;
}

export interface IVaccination {
    name: string;
    date: Date;
    nextDueDate?: Date;
    notes?: string;
}

export interface IMedicine {
    name: string;
    dosage: string;
    frequency: string;
    startDate: Date;
    endDate?: Date;
    reminderTime?: string;
    notes?: string;
}

export interface IDoctorVisit {
    date: Date;
    doctor: string;
    reason: string;
    diagnosis?: string;
    prescription?: string;
    nextVisit?: Date;
    notes?: string;
}

export interface IGrowthRecord {
    date: Date;
    weight: number; // in kg
    height: number; // in cm
    headCircumference?: number; // in cm
    notes?: string;
}

export interface IBabyCare extends Document {
    userId: mongoose.Types.ObjectId;
    babyName: string;
    dateOfBirth: Date;
    gender: 'male' | 'female' | 'other';
    bloodGroup?: string;
    diaperLogs: IDiaperLog[];
    feedingLogs: IFeedingLog[];
    sleepLogs: ISleepLog[];
    vaccinations: IVaccination[];
    medicines: IMedicine[];
    doctorVisits: IDoctorVisit[];
    growthRecords: IGrowthRecord[];
    createdAt: Date;
    updatedAt: Date;
}

const babyCareSchema = new Schema<IBabyCare>(
    {
        userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
        babyName: { type: String, required: true },
        dateOfBirth: { type: Date, required: true },
        gender: { type: String, enum: ['male', 'female', 'other'], required: true },
        bloodGroup: { type: String },
        diaperLogs: [{
            timestamp: { type: Date, required: true },
            type: { type: String, enum: ['wet', 'dirty', 'both'], required: true },
            notes: { type: String },
        }],
        feedingLogs: [{
            timestamp: { type: Date, required: true },
            type: { type: String, enum: ['milk', 'solid', 'both'], required: true },
            amount: { type: String },
            notes: { type: String },
        }],
        sleepLogs: [{
            startTime: { type: Date, required: true },
            endTime: { type: Date },
            duration: { type: Number },
            notes: { type: String },
        }],
        vaccinations: [{
            name: { type: String, required: true },
            date: { type: Date, required: true },
            nextDueDate: { type: Date },
            notes: { type: String },
        }],
        medicines: [{
            name: { type: String, required: true },
            dosage: { type: String, required: true },
            frequency: { type: String, required: true },
            startDate: { type: Date, required: true },
            endDate: { type: Date },
            reminderTime: { type: String },
            notes: { type: String },
        }],
        doctorVisits: [{
            date: { type: Date, required: true },
            doctor: { type: String, required: true },
            reason: { type: String, required: true },
            diagnosis: { type: String },
            prescription: { type: String },
            nextVisit: { type: Date },
            notes: { type: String },
        }],
        growthRecords: [{
            date: { type: Date, required: true },
            weight: { type: Number, required: true },
            height: { type: Number, required: true },
            headCircumference: { type: Number },
            notes: { type: String },
        }],
    },
    { timestamps: true }
);

babyCareSchema.index({ userId: 1 });

export const BabyCare: Model<IBabyCare> =
    mongoose.models.BabyCare || mongoose.model<IBabyCare>('BabyCare', babyCareSchema);
