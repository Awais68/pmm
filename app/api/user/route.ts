import { NextRequest } from 'next/server';
import dbConnect from '@/lib/db';
import { User } from '@/models/User';
import { requireAuth } from '@/lib/auth';
import { successResponse, errorResponse, unauthorizedResponse } from '@/lib/api-response';

export async function GET(request: NextRequest) {
    try {
        const authUser = requireAuth(request);
        if (!authUser) {
            return unauthorizedResponse();
        }

        await dbConnect();

        const user = await User.findById(authUser.userId).select('-password');
        if (!user) {
            return unauthorizedResponse();
        }

        return successResponse({
            id: user._id,
            name: user.name,
            email: user.email,
            avatar: user.avatar,
            theme: user.theme,
            notifications: user.notifications,
        });
    } catch (error) {
        console.error('Get user error:', error);
        if (error instanceof Error && error.message === 'Unauthorized') {
            return unauthorizedResponse();
        }
        return errorResponse(error);
    }
}

export async function PUT(request: NextRequest) {
    try {
        const authUser = requireAuth(request);
        if (!authUser) {
            return unauthorizedResponse();
        }

        await dbConnect();

        const body = await request.json();
        const { name, avatar, theme, notifications } = body;

        const user = await User.findByIdAndUpdate(
            authUser.userId,
            {
                ...(name && { name }),
                ...(avatar !== undefined && { avatar }),
                ...(theme && { theme }),
                ...(notifications && { notifications }),
            },
            { new: true }
        ).select('-password');

        if (!user) {
            return unauthorizedResponse();
        }

        return successResponse(
            {
                id: user._id,
                name: user.name,
                email: user.email,
                avatar: user.avatar,
                theme: user.theme,
                notifications: user.notifications,
            },
            'Profile updated successfully'
        );
    } catch (error) {
        console.error('Update user error:', error);
        if (error instanceof Error && error.message === 'Unauthorized') {
            return unauthorizedResponse();
        }
        return errorResponse(error);
    }
}
