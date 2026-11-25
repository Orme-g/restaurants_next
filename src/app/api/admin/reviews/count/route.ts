import { NextRequest, NextResponse } from "next/server";
import { checkAdminAccess } from "@/modules/auth/services/auth.service";
import { createApiError } from "@/core/error/createApiError";
import { reviewStatusSchema } from "@/modules/reviews/models/review.validators";
import { getReviewsNumberByStatus } from "@/modules/reviews/services/reviews.services";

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
        const status = request.nextUrl.searchParams.get('status');
        const validatedStatus = reviewStatusSchema.safeParse(status);
        if (!validatedStatus.success) {
            return createApiError({
                code: 'VALIDATION_ERROR',
                statusCode: 400,
                message: validatedStatus.error.issues[0].message,
            });
        }
        const reviewsCount = await getReviewsNumberByStatus(validatedStatus.data);
        return NextResponse.json(reviewsCount, {
            headers: {
                'Cache-Control': 'no-store',
            },
        });
    } catch(error) {
        console.error('Get reviews count error:', error);
        return createApiError({
            code: 'INTERNAL_ERROR',
            statusCode: 500,
            message: 'Не удалось посчитать отзывы по запрошенному статусу',
        });
    }
}