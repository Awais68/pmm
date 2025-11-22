import { NextRequest } from 'next/server';
import bcrypt from 'bcryptjs';
import dbConnect from '@/lib/db';
import { User } from '@/models/User';
import { signToken } from '@/lib/auth';
import { successResponse, errorResponse, validationError } from '@/lib/api-response';

export async function POST(request: NextRequest) {
    try {
        await dbConnect();

        const body = await request.json();
        const { email, password } = body;

        if (!email || !password) {
            return validationError('Email and password are required');
        }

        // Find user
        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) {
            return validationError('Invalid credentials');
        }

        // Check password
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return validationError('Invalid credentials');
        }

        // Generate token
        const token = signToken({
            userId: user._id.toString(),
            email: user.email,
        });

        return successResponse(
            {
                token,
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    avatar: user.avatar,
                    theme: user.theme,
                    notifications: user.notifications,
                },
            },
            'Login successful'
        );
    } catch (error) {
        console.error('Login error:', error);
        return errorResponse(error);
    }
}
