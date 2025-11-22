import { NextRequest } from 'next/server';
import dbConnect from '@/lib/db';
import { MilkRecord } from '@/models/MilkRecord';
import { requireAuth } from '@/lib/auth';
import { successResponse, errorResponse, unauthorizedResponse, validationError } from '@/lib/api-response';

export async function GET(request: NextRequest) {
    try {
        const authUser = requireAuth(request);
        if (!authUser) return unauthorizedResponse();

        await dbConnect();

        const { searchParams } = new URL(request.url);
        const month = searchParams.get('month');
        const category = searchParams.get('category');

        const query: any = { userId: authUser.userId };

        if (category) {
            query.category = category;
        }

        if (month) {
            const date = new Date(month);
            const startOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
            const endOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0);
            query.date = { $gte: startOfMonth, $lte: endOfMonth };
        }

        const records = await MilkRecord.find(query).sort({ date: -1 });
        return successResponse(records);
    } catch (error) {
        console.error('Get milk records error:', error);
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
        const { date, liters, ratePerLiter, category, notes } = body;

        if (!date || !liters || !ratePerLiter) {
            return validationError('Date, liters, and rate per liter are required');
        }

        const totalAmount = liters * ratePerLiter;

        const record = await MilkRecord.create({
            userId: authUser.userId,
            date: new Date(date),
            liters,
            ratePerLiter,
            totalAmount,
            category: category || 'buffalo',
            notes,
        });

        return successResponse(record, 'Milk record created successfully');
    } catch (error) {
        console.error('Create milk record error:', error);
        if (error instanceof Error && error.message === 'Unauthorized') {
            return unauthorizedResponse();
        }
        return errorResponse(error);
    }
}
