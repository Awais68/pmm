import { NextRequest } from 'next/server';
import dbConnect from '@/lib/db';
import { Task } from '@/models/Task';
import { requireAuth } from '@/lib/auth';
import { successResponse, errorResponse, unauthorizedResponse, validationError } from '@/lib/api-response';

export async function GET(request: NextRequest) {
    try {
        const authUser = requireAuth(request);
        if (!authUser) {
            return unauthorizedResponse();
        }

        await dbConnect();

        const { searchParams } = new URL(request.url);
        const status = searchParams.get('status');
        const category = searchParams.get('category');
        const month = searchParams.get('month');
        const includeDeleted = searchParams.get('includeDeleted') === 'true';

        const query: any = { userId: authUser.userId };

        if (!includeDeleted) {
            query.isDeleted = false;
        }

        if (status) {
            query.status = status;
        }

        if (category) {
            query.category = category;
        }

        if (month) {
            const date = new Date(month);
            const startOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
            const endOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0);
            query.deadline = { $gte: startOfMonth, $lte: endOfMonth };
        }

        const tasks = await Task.find(query).sort({ deadline: 1, priority: -1 });

        return successResponse(tasks);
    } catch (error) {
        console.error('Get tasks error:', error);
        if (error instanceof Error && error.message === 'Unauthorized') {
            return unauthorizedResponse();
        }
        return errorResponse(error);
    }
}

export async function POST(request: NextRequest) {
    try {
        const authUser = requireAuth(request);
        if (!authUser) {
            return unauthorizedResponse();
        }

        await dbConnect();

        const body = await request.json();
        const { title, description, deadline, priority, category, isMonthlyRepeating, repeatDay } = body;

        if (!title || !deadline) {
            return validationError('Title and deadline are required');
        }

        const task = await Task.create({
            userId: authUser.userId,
            title,
            description,
            deadline: new Date(deadline),
            priority: priority || 'medium',
            category: category || 'General',
            isMonthlyRepeating: isMonthlyRepeating || false,
            repeatDay: repeatDay || null,
            status: 'pending',
        });

        return successResponse(task, 'Task created successfully');
    } catch (error) {
        console.error('Create task error:', error);
        if (error instanceof Error && error.message === 'Unauthorized') {
            return unauthorizedResponse();
        }
        return errorResponse(error);
    }
}
