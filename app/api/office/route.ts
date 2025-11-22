import { NextRequest } from 'next/server';
import dbConnect from '@/lib/db';
import { OfficeTask } from '@/models/OfficeTask';
import { requireAuth } from '@/lib/auth';
import { successResponse, errorResponse, unauthorizedResponse, validationError } from '@/lib/api-response';

export async function GET(request: NextRequest) {
    try {
        const authUser = requireAuth(request);
        if (!authUser) return unauthorizedResponse();

        await dbConnect();

        const { searchParams } = new URL(request.url);
        const project = searchParams.get('project');
        const status = searchParams.get('status');
        const includeDeleted = searchParams.get('includeDeleted') === 'true';

        const query: any = { userId: authUser.userId };

        if (!includeDeleted) {
            query.isDeleted = false;
        }

        if (project) {
            query.project = project;
        }

        if (status) {
            query.status = status;
        }

        const tasks = await OfficeTask.find(query).sort({ deadline: 1, priority: -1 });
        return successResponse(tasks);
    } catch (error) {
        console.error('Get office tasks error:', error);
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
        const { title, description, project, priority, deadline, assignedTo, tags } = body;

        if (!title || !project) {
            return validationError('Title and project are required');
        }

        const task = await OfficeTask.create({
            userId: authUser.userId,
            title,
            description,
            project,
            priority: priority || 'medium',
            status: 'todo',
            progress: 0,
            deadline: deadline ? new Date(deadline) : undefined,
            assignedTo,
            tags: tags || [],
            isDeleted: false,
        });

        return successResponse(task, 'Office task created successfully');
    } catch (error) {
        console.error('Create office task error:', error);
        if (error instanceof Error && error.message === 'Unauthorized') {
            return unauthorizedResponse();
        }
        return errorResponse(error);
    }
}
