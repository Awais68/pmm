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
        const { email, password, name } = body;

        if (!email || !password || !name) {
            return validationError('Email, password, and name are required');
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email: email.toLowerCase() });
        if (existingUser) {
            return validationError('User with this email already exists');
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const user = await User.create({
            name,
            email: email.toLowerCase(),
            password: hashedPassword,
            theme: 'light',
            notifications: {
                email: true,
                push: true,
                tasks: true,
                shopping: true,
                milk: true,
                baby: true,
                office: true,
            },
        });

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
            'User registered successfully'
        );
    } catch (error) {
        console.error('Register error:', error);
        return errorResponse(error);
    }
}
