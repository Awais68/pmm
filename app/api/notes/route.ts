import { NextRequest } from 'next/server';
import dbConnect from '@/lib/db';
import { Note } from '@/models/Note';
import { requireAuth } from '@/lib/auth';
import { successResponse, errorResponse, unauthorizedResponse, validationError } from '@/lib/api-response';
import { structureNoteWithAI } from '@/lib/ai';

export async function GET(request: NextRequest) {
    try {
        const authUser = requireAuth(request);
        if (!authUser) return unauthorizedResponse();

        await dbConnect();

        const { searchParams } = new URL(request.url);
        const category = searchParams.get('category');
        const includeDeleted = searchParams.get('includeDeleted') === 'true';

        const query: any = { userId: authUser.userId };

        if (!includeDeleted) {
            query.isDeleted = false;
        }

        if (category) {
            query.category = category;
        }

        const notes = await Note.find(query).sort({ isPinned: -1, createdAt: -1 });
        return successResponse(notes);
    } catch (error) {
        console.error('Get notes error:', error);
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
        const { title, content, category, tags, deadline, useAI } = body;

        if (!title || !content) {
            return validationError('Title and content are required');
        }

        let aiStructure = null;
        let finalCategory = category;

        if (useAI) {
            aiStructure = await structureNoteWithAI(content);
            if (aiStructure && !category) {
                finalCategory = aiStructure.suggestedCategory;
            }
        }

        const note = await Note.create({
            userId: authUser.userId,
            title,
            content,
            category: finalCategory || 'Other',
            tags: tags || [],
            aiGenerated: !!useAI,
            aiStructure: aiStructure ? {
                headings: aiStructure.headings,
                summary: aiStructure.summary,
            } : undefined,
            deadline: deadline ? new Date(deadline) : undefined,
            isPinned: false,
            isDeleted: false,
        });

        return successResponse(note, 'Note created successfully');
    } catch (error) {
        console.error('Create note error:', error);
        if (error instanceof Error && error.message === 'Unauthorized') {
            return unauthorizedResponse();
        }
        return errorResponse(error);
    }
}
