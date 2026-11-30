import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/modules/admin/guards/requireAdminApi";
import { createApiError } from "@/core/error/createApiError";
import { reviewStatusSchema } from "@/modules/reviews/models/review.validators";
import { getReviewsNumberByStatus } from "@/modules/reviews/services/reviews.services";

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
    try {
        const access = await requireAdminApi(request);
        if (access.status !== 'allowed') {
            return access;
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