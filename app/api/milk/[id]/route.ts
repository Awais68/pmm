import { NextRequest } from 'next/server';
import dbConnect from '@/lib/db';
import { MilkRecord } from '@/models/MilkRecord';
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
        const { date, liters, ratePerLiter, category, notes } = body;

        const updateData: any = {};
        if (date !== undefined) updateData.date = new Date(date);
        if (liters !== undefined) updateData.liters = liters;
        if (ratePerLiter !== undefined) updateData.ratePerLiter = ratePerLiter;
        if (category !== undefined) updateData.category = category;
        if (notes !== undefined) updateData.notes = notes;

        if (liters !== undefined || ratePerLiter !== undefined) {
            const record = await MilkRecord.findOne({ _id: params.id, userId: authUser.userId });
            if (record) {
                const newLiters = liters !== undefined ? liters : record.liters;
                const newRate = ratePerLiter !== undefined ? ratePerLiter : record.ratePerLiter;
                updateData.totalAmount = newLiters * newRate;
            }
        }

        const record = await MilkRecord.findOneAndUpdate(
            { _id: params.id, userId: authUser.userId },
            updateData,
            { new: true }
        );

        if (!record) return validationError('Milk record not found');

        return successResponse(record, 'Milk record updated successfully');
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

        const record = await MilkRecord.findOneAndDelete({ _id: params.id, userId: authUser.userId });
        if (!record) return validationError('Milk record not found');

        return successResponse(null, 'Milk record deleted successfully');
    } catch (error) {
        if (error instanceof Error && error.message === 'Unauthorized') {
            return unauthorizedResponse();
        }
        return errorResponse(error);
    }
}
