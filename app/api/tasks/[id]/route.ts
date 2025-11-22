import { NextRequest } from 'next/server';
import dbConnect from '@/lib/db';
import { Task } from '@/models/Task';
import { requireAuth } from '@/lib/auth';
import { successResponse, errorResponse, unauthorizedResponse, validationError } from '@/lib/api-response';

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const authUser = requireAuth(request);
        if (!authUser) {
            return unauthorizedResponse();
        }

        await dbConnect();

        const task = await Task.findOne({ _id: params.id, userId: authUser.userId });

        if (!task) {
            return validationError('Task not found');
        }

        return successResponse(task);
    } catch (error) {
        console.error('Get task error:', error);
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
        if (!authUser) {
            return unauthorizedResponse();
        }

        await dbConnect();

        const body = await request.json();
        const { title, description, deadline, priority, category, status, isMonthlyRepeating, repeatDay } = body;

        const updateData: any = {};

        if (title !== undefined) updateData.title = title;
        if (description !== undefined) updateData.description = description;
        if (deadline !== undefined) updateData.deadline = new Date(deadline);
        if (priority !== undefined) updateData.priority = priority;
        if (category !== undefined) updateData.category = category;
        if (status !== undefined) {
            updateData.status = status;
            if (status === 'done') {
                updateData.completedAt = new Date();
            }
        }
        if (isMonthlyRepeating !== undefined) updateData.isMonthlyRepeating = isMonthlyRepeating;
        if (repeatDay !== undefined) updateData.repeatDay = repeatDay;

        const task = await Task.findOneAndUpdate(
            { _id: params.id, userId: authUser.userId },
            updateData,
            { new: true }
        );

        if (!task) {
            return validationError('Task not found');
        }

        return successResponse(task, 'Task updated successfully');
    } catch (error) {
        console.error('Update task error:', error);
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
        if (!authUser) {
            return unauthorizedResponse();
        }

        await dbConnect();

        const { searchParams } = new URL(request.url);
        const permanent = searchParams.get('permanent') === 'true';

        if (permanent) {
            const task = await Task.findOneAndDelete({ _id: params.id, userId: authUser.userId });
            if (!task) {
                return validationError('Task not found');
            }
            return successResponse(null, 'Task permanently deleted');
        } else {
            const task = await Task.findOneAndUpdate(
                { _id: params.id, userId: authUser.userId },
                { isDeleted: true, deletedAt: new Date() },
                { new: true }
            );
            if (!task) {
                return validationError('Task not found');
            }
            return successResponse(task, 'Task moved to recycle bin');
        }
    } catch (error) {
        console.error('Delete task error:', error);
        if (error instanceof Error && error.message === 'Unauthorized') {
            return unauthorizedResponse();
        }
        return errorResponse(error);
    }
}
