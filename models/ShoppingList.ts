import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IShoppingItem {
    title: string;
    quantity: number;
    price: number;
    category: string;
    notes?: string;
    isCompleted: boolean;
    completedAt?: Date;
}

export interface IShoppingList extends Document {
    userId: mongoose.Types.ObjectId;
    name: string; // e.g., "Grocery", "Fruits", "Dairy", "Household"
    items: IShoppingItem[];
    totalAmount: number;
    isActive: boolean;
    completedAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}

const shoppingItemSchema = new Schema<IShoppingItem>({
    title: { type: String, required: true },
    quantity: { type: Number, required: true, default: 1 },
    price: { type: Number, required: true, default: 0 },
    category: { type: String, required: true },
    notes: { type: String },
    isCompleted: { type: Boolean, default: false },
    completedAt: { type: Date },
}, { _id: true });

const shoppingListSchema = new Schema<IShoppingList>(
    {
        userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
        name: { type: String, required: true },
        items: [shoppingItemSchema],
        totalAmount: { type: Number, default: 0 },
        isActive: { type: Boolean, default: true },
        completedAt: { type: Date },
    },
    { timestamps: true }
);

shoppingListSchema.index({ userId: 1, isActive: 1 });

export const ShoppingList: Model<IShoppingList> =
    mongoose.models.ShoppingList || mongoose.model<IShoppingList>('ShoppingList', shoppingListSchema);
