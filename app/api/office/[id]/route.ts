import { NextRequest } from 'next/server';
import dbConnect from '@/lib/db';
import { OfficeTask } from '@/models/OfficeTask';
import { requireAuth } from '@/lib/auth';
import { successResponse, errorResponse, unauthorizedResponse, validationError } from '@/lib/api-response';

export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const authUser = requireAuth(request);
        if (!authUser) return unauthorizedResponse();

        await dbConnect();

        const body = await request.json();
        const { title, description, project, priority, status, progress, deadline, assignedTo, tags } = body;

        const updateData: any = {};
        if (title !== undefined) updateData.title = title;
        if (description !== undefined) updateData.description = description;
        if (project !== undefined) updateData.project = project;
        if (priority !== undefined) updateData.priority = priority;
        if (status !== undefined) {
            updateData.status = status;
            if (status === 'completed') {
                updateData.completedAt = new Date();
                updateData.progress = 100;
            }
        }
        if (progress !== undefined) updateData.progress = progress;
        if (deadline !== undefined) updateData.deadline = deadline ? new Date(deadline) : null;
        if (assignedTo !== undefined) updateData.assignedTo = assignedTo;
        if (tags !== undefined) updateData.tags = tags;

        const task = await OfficeTask.findOneAndUpdate(
            { _id: params.id, userId: authUser.userId },
            updateData,
            { new: true }
        );

        if (!task) return validationError('Office task not found');

        return successResponse(task, 'Office task updated successfully');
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

        const { searchParams } = new URL(request.url);
        const permanent = searchParams.get('permanent') === 'true';

        if (permanent) {
            const task = await OfficeTask.findOneAndDelete({ _id: params.id, userId: authUser.userId });
            if (!task) return validationError('Office task not found');
            return successResponse(null, 'Office task permanently deleted');
        } else {
            const task = await OfficeTask.findOneAndUpdate(
                { _id: params.id, userId: authUser.userId },
                { isDeleted: true, deletedAt: new Date() },
                { new: true }
            );
            if (!task) return validationError('Office task not found');
            return successResponse(task, 'Office task moved to recycle bin');
        }
    } catch (error) {
        if (error instanceof Error && error.message === 'Unauthorized') {
            return unauthorizedResponse();
        }
        return errorResponse(error);
    }
}
