import { NextRequest } from 'next/server';
import dbConnect from '@/lib/db';
import { Note } from '@/models/Note';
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
        const { title, content, category, tags, deadline, isPinned } = body;

        const updateData: any = {};
        if (title !== undefined) updateData.title = title;
        if (content !== undefined) updateData.content = content;
        if (category !== undefined) updateData.category = category;
        if (tags !== undefined) updateData.tags = tags;
        if (deadline !== undefined) updateData.deadline = deadline ? new Date(deadline) : null;
        if (isPinned !== undefined) updateData.isPinned = isPinned;

        const note = await Note.findOneAndUpdate(
            { _id: params.id, userId: authUser.userId },
            updateData,
            { new: true }
        );

        if (!note) return validationError('Note not found');

        return successResponse(note, 'Note updated successfully');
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
            const note = await Note.findOneAndDelete({ _id: params.id, userId: authUser.userId });
            if (!note) return validationError('Note not found');
            return successResponse(null, 'Note permanently deleted');
        } else {
            const note = await Note.findOneAndUpdate(
                { _id: params.id, userId: authUser.userId },
                { isDeleted: true, deletedAt: new Date() },
                { new: true }
            );
            if (!note) return validationError('Note not found');
            return successResponse(note, 'Note moved to recycle bin');
        }
    } catch (error) {
        if (error instanceof Error && error.message === 'Unauthorized') {
            return unauthorizedResponse();
        }
        return errorResponse(error);
    }
}
