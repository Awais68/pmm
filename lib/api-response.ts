import { NextResponse } from 'next/server';

export function successResponse(data: any, message?: string) {
    return NextResponse.json({
        success: true,
        message,
        data,
    });
}

export function errorResponse(error: any, status: number = 500) {
    const message = error instanceof Error ? error.message : 'Something went wrong';

    return NextResponse.json(
        {
            success: false,
            error: message,
        },
        { status }
    );
}

export function unauthorizedResponse() {
    return NextResponse.json(
        {
            success: false,
            error: 'Unauthorized',
        },
        { status: 401 }
    );
}

export function validationError(message: string) {
    return NextResponse.json(
        {
            success: false,
            error: message,
        },
        { status: 400 }
    );
}
