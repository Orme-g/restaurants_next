import { NextRequest, NextResponse } from "next/server";
import { checkAdminAccess } from "@/modules/auth/services/auth.service";
import { getPendingReviews } from "@/modules/reviews/services/reviews.services";
import { createApiError } from "@/core/error/createApiError";
import { reviewCursorSchema } from "@/modules/reviews/models/review.validators";

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
    try {
        const token = request.cookies.get('session')?.value;
        const access = await checkAdminAccess(token);
        if (access.status !== 'allowed') {
            return createApiError({
                code: access.status === 'forbidden' ? 'FORBIDDEN' : 'UNAUTHORIZED',
                statusCode: access.status === 'forbidden' ? 403 : 401,
                message: access.status === 'forbidden' ? 'Недостаточно прав' : 'Требуется авторизация',
            });
        }
        const rawCursor = request.nextUrl.searchParams.get('cursor');
        let cursor: unknown = undefined;
        if (rawCursor !== null) {
            try {
                cursor = JSON.parse(rawCursor);
            } catch {
                return createApiError({
                    code: 'VALIDATION_ERROR',
                    statusCode: 400,
                    message: 'Некорректный формат курсора',
                });
            }
        }
        const validatedCursor = reviewCursorSchema.safeParse(cursor);
        if (!validatedCursor.success) {
            return createApiError({
                code: 'VALIDATION_ERROR',
                statusCode: 400,
                message: validatedCursor.error.issues[0].message,
            });
        }
        const reviews = await getPendingReviews(validatedCursor.data);
        return NextResponse.json(reviews, {
            headers: {
                'Cache-Control': 'no-store',
            },
        });
    } catch (error) {
        console.error('Get pending reviews error:', error);
        return createApiError({
            code: 'INTERNAL_ERROR',
            statusCode: 500,
            message: 'Не удалось получить отзывы ожидающие модерации',
        });
    }
};