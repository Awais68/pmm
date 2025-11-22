import { NextRequest } from 'next/server';
import dbConnect from '@/lib/db';
import { BabyCare } from '@/models/BabyCare';
import { requireAuth } from '@/lib/auth';
import { successResponse, errorResponse, unauthorizedResponse, validationError } from '@/lib/api-response';

export async function GET(request: NextRequest) {
    try {
        const authUser = requireAuth(request);
        if (!authUser) return unauthorizedResponse();

        await dbConnect();

        const babyProfiles = await BabyCare.find({ userId: authUser.userId });
        return successResponse(babyProfiles);
    } catch (error) {
        console.error('Get baby profiles error:', error);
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
        const { babyName, dateOfBirth, gender, bloodGroup } = body;

        if (!babyName || !dateOfBirth || !gender) {
            return validationError('Baby name, date of birth, and gender are required');
        }

        const profile = await BabyCare.create({
            userId: authUser.userId,
            babyName,
            dateOfBirth: new Date(dateOfBirth),
            gender,
            bloodGroup,
            diaperLogs: [],
            feedingLogs: [],
            sleepLogs: [],
            vaccinations: [],
            medicines: [],
            doctorVisits: [],
            growthRecords: [],
        });

        return successResponse(profile, 'Baby profile created successfully');
    } catch (error) {
        console.error('Create baby profile error:', error);
        if (error instanceof Error && error.message === 'Unauthorized') {
            return unauthorizedResponse();
        }
        return errorResponse(error);
    }
}
