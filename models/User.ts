import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IUser extends Document {
    name: string;
    email: string;
    password: string;
    avatar?: string;
    theme: 'light' | 'dark';
    notifications: {
        email: boolean;
        push: boolean;
        tasks: boolean;
        shopping: boolean;
        milk: boolean;
        baby: boolean;
        office: boolean;
    };
    pushSubscription?: any;
    createdAt: Date;
    updatedAt: Date;
}

const userSchema = new Schema<IUser>(
    {
        name: { type: String, required: true },
        email: { type: String, required: true, unique: true },
        password: { type: String, required: true },
        avatar: { type: String },
        theme: { type: String, enum: ['light', 'dark'], default: 'light' },
        notifications: {
            email: { type: Boolean, default: true },
            push: { type: Boolean, default: true },
            tasks: { type: Boolean, default: true },
            shopping: { type: Boolean, default: true },
            milk: { type: Boolean, default: true },
            baby: { type: Boolean, default: true },
            office: { type: Boolean, default: true },
        },
        pushSubscription: { type: Schema.Types.Mixed },
    },
    { timestamps: true }
);

export const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', userSchema);
