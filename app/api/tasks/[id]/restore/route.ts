import { NextRequest } from 'next/server';
import dbConnect from '@/lib/db';
import { Task } from '@/models/Task';
import { requireAuth } from '@/lib/auth';
import { successResponse, errorResponse, unauthorizedResponse } from '@/lib/api-response';

export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const authUser = requireAuth(request);
        if (!authUser) {
            return unauthorizedResponse();
        }

        await dbConnect();

        const task = await Task.findOneAndUpdate(
            { _id: params.id, userId: authUser.userId, isDeleted: true },
            { isDeleted: false, deletedAt: null },
            { new: true }
        );

        if (!task) {
            return errorResponse(new Error('Task not found or not in recycle bin'), 404);
        }

        return successResponse(task, 'Task restored successfully');
    } catch (error) {
        console.error('Restore task error:', error);
        if (error instanceof Error && error.message === 'Unauthorized') {
            return unauthorizedResponse();
        }
        return errorResponse(error);
    }
}
