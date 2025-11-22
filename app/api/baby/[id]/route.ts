import { NextRequest } from 'next/server';
import dbConnect from '@/lib/db';
import { BabyCare } from '@/models/BabyCare';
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

        const profile = await BabyCare.findOne({ _id: params.id, userId: authUser.userId });
        if (!profile) return validationError('Baby profile not found');

        return successResponse(profile);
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
        const { babyName, dateOfBirth, gender, bloodGroup } = body;

        const updateData: any = {};
        if (babyName !== undefined) updateData.babyName = babyName;
        if (dateOfBirth !== undefined) updateData.dateOfBirth = new Date(dateOfBirth);
        if (gender !== undefined) updateData.gender = gender;
        if (bloodGroup !== undefined) updateData.bloodGroup = bloodGroup;

        const profile = await BabyCare.findOneAndUpdate(
            { _id: params.id, userId: authUser.userId },
            updateData,
            { new: true }
        );

        if (!profile) return validationError('Baby profile not found');

        return successResponse(profile, 'Baby profile updated successfully');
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

        const profile = await BabyCare.findOneAndDelete({ _id: params.id, userId: authUser.userId });
        if (!profile) return validationError('Baby profile not found');

        return successResponse(null, 'Baby profile deleted successfully');
    } catch (error) {
        if (error instanceof Error && error.message === 'Unauthorized') {
            return unauthorizedResponse();
        }
        return errorResponse(error);
    }
}
