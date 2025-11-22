import { NextRequest } from 'next/server';
import dbConnect from '@/lib/db';
import { ShoppingList } from '@/models/ShoppingList';
import { requireAuth } from '@/lib/auth';
import { successResponse, errorResponse, unauthorizedResponse, validationError } from '@/lib/api-response';

export async function GET(request: NextRequest) {
    try {
        const authUser = requireAuth(request);
        if (!authUser) return unauthorizedResponse();

        await dbConnect();

        const { searchParams } = new URL(request.url);
        const isActive = searchParams.get('isActive');

        const query: any = { userId: authUser.userId };
        if (isActive !== null) {
            query.isActive = isActive === 'true';
        }

        const lists = await ShoppingList.find(query).sort({ createdAt: -1 });
        return successResponse(lists);
    } catch (error) {
        console.error('Get shopping lists error:', error);
        if (error instanceof Error && error.message === 'Unauthorized') {
            return unauthorizedResponse();
        }
        return errorResponse(error);
    }
}

export async function POST(request: NextRequest) {
    try {
        const authUser = requireAuth(request);
        if (!authUser) return unauthorizedResponse();

        await dbConnect();

        const body = await request.json();
        const { name, items } = body;

        if (!name) {
            return validationError('List name is required');
        }

        const totalAmount = items?.reduce((sum: number, item: any) =>
            sum + (item.price * item.quantity), 0) || 0;

        const list = await ShoppingList.create({
            userId: authUser.userId,
            name,
            items: items || [],
            totalAmount,
            isActive: true,
        });

        return successResponse(list, 'Shopping list created successfully');
    } catch (error) {
        console.error('Create shopping list error:', error);
        if (error instanceof Error && error.message === 'Unauthorized') {
            return unauthorizedResponse();
        }
        return errorResponse(error);
    }
}
