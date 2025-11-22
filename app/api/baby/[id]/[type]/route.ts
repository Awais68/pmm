import { NextRequest } from 'next/server';
import dbConnect from '@/lib/db';
import { BabyCare } from '@/models/BabyCare';
import { requireAuth } from '@/lib/auth';
import { successResponse, errorResponse, unauthorizedResponse, validationError } from '@/lib/api-response';

export async function POST(
    request: NextRequest,
    { params }: { params: { id: string; type: string } }
) {
    try {
        const authUser = requireAuth(request);
        if (!authUser) return unauthorizedResponse();

        await dbConnect();

        const body = await request.json();
        const { type } = params;

        const profile = await BabyCare.findOne({ _id: params.id, userId: authUser.userId });
        if (!profile) return validationError('Baby profile not found');

        switch (type) {
            case 'diaper':
                profile.diaperLogs.push(body);
                break;
            case 'feeding':
                profile.feedingLogs.push(body);
                break;
            case 'sleep':
                profile.sleepLogs.push(body);
                break;
            case 'vaccination':
                profile.vaccinations.push(body);
                break;
            case 'medicine':
                profile.medicines.push(body);
                break;
            case 'doctor':
                profile.doctorVisits.push(body);
                break;
            case 'growth':
                profile.growthRecords.push(body);
                break;
            default:
                return validationError('Invalid log type');
        }

        await profile.save();

        return successResponse(profile, 'Log added successfully');
    } catch (error) {
        if (error instanceof Error && error.message === 'Unauthorized') {
            return unauthorizedResponse();
        }
        return errorResponse(error);
    }
}
