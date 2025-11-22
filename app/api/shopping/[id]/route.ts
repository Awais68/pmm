import { NextRequest } from 'next/server';
import dbConnect from '@/lib/db';
import { ShoppingList } from '@/models/ShoppingList';
import { requireAuth } from '@/lib/auth';
import { successResponse, errorResponse, unauthorizedResponse, validationError } from '@/lib/api-response';

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const authUser = requireAuth(request);
        if (!authUser) return unauthorizedResponse();

        await dbConnect();

        const list = await ShoppingList.findOne({ _id: params.id, userId: authUser.userId });
        if (!list) return validationError('Shopping list not found');

        return successResponse(list);
    } catch (error) {
        if (error instanceof Error && error.message === 'Unauthorized') {
            return unauthorizedResponse();
        }
        return errorResponse(error);
    }
}

export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const authUser = requireAuth(request);
        if (!authUser) return unauthorizedResponse();

        await dbConnect();

        const body = await request.json();
        const { name, items, isActive } = body;

        const updateData: any = {};
        if (name !== undefined) updateData.name = name;
        if (items !== undefined) {
            updateData.items = items;
            updateData.totalAmount = items.reduce((sum: number, item: any) =>
                sum + (item.price * item.quantity), 0);
        }
        if (isActive !== undefined) {
            updateData.isActive = isActive;
            if (!isActive) updateData.completedAt = new Date();
        }

        const list = await ShoppingList.findOneAndUpdate(
            { _id: params.id, userId: authUser.userId },
            updateData,
            { new: true }
        );

        if (!list) return validationError('Shopping list not found');

        return successResponse(list, 'Shopping list updated successfully');
    } catch (error) {
        if (error instanceof Error && error.message === 'Unauthorized') {
            return unauthorizedResponse();
        }
        return errorResponse(error);
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const authUser = requireAuth(request);
        if (!authUser) return unauthorizedResponse();

        await dbConnect();

        const list = await ShoppingList.findOneAndDelete({ _id: params.id, userId: authUser.userId });
        if (!list) return validationError('Shopping list not found');

        return successResponse(null, 'Shopping list deleted successfully');
    } catch (error) {
        if (error instanceof Error && error.message === 'Unauthorized') {
            return unauthorizedResponse();
        }
        return errorResponse(error);
    }
}
