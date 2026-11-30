import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/modules/admin/guards/requireAdminApi";
import { getPendingReviews } from "@/modules/reviews/services/reviews.services";
import { createApiError } from "@/core/error/createApiError";
import { reviewCursorSchema } from "@/modules/reviews/models/review.validators";

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
    try {
        const access = await requireAdminApi(request);
        if (access.status !== 'allowed') {
            return access;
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