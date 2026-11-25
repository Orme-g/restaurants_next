import { NextRequest, NextResponse } from "next/server";
import { getRestaurantReviews, postNewRestaurantReview } from "@/modules/reviews/services/reviews.services";
import { reviewFormSchema, reviewCursorSchema } from "@/modules/reviews/models/review.validators";
import { restaurantIdSchema } from "@/modules/restaurants/models/restaurant.validators";
import { validateSessionToken } from "@/modules/auth/services/auth.service";
import { createApiError } from "@/core/error/createApiError";
import { z } from "zod";

export const runtime = "nodejs";

export async function GET(request: NextRequest, { params }: { params: Promise<{ restaurantId: string }> }) {
    try {
        const { restaurantId } = await params;
        const validatedRestaurantId = restaurantIdSchema.safeParse(restaurantId);
        if (!validatedRestaurantId.success) {
            return createApiError({
                code: 'VALIDATION_ERROR',
                message: validatedRestaurantId.error.issues[0].message,
                statusCode: 400,
            })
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
        const restaurantReviews = await getRestaurantReviews(validatedRestaurantId.data, validatedCursor.data);
        return NextResponse.json(restaurantReviews, { status: 200 });
    } catch (error) {
        console.error(error);
        return createApiError({
            code: 'INTERNAL_ERROR',
            statusCode: 500,
            message: 'Не удалось получить отзывы ресторана',
        });
    }
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ restaurantId: string }> }) {
    try {
        const token = request.cookies.get('session')?.value;
        if (!token) {
            return createApiError({
                code: 'UNAUTHORIZED',
                message: 'Необходима авторизация',
                statusCode: 401,
            })
        }
        const userId = await validateSessionToken(token);
        if (!userId) {
            const response = createApiError({
                code: 'UNAUTHORIZED',
                message: 'Сессия недействительна',
                statusCode: 401,
            })
            response.cookies.delete('session');
            return response;
        }
        const { restaurantId } = await params;
        const validatedRestaurantId = restaurantIdSchema.safeParse(restaurantId);
        if (!validatedRestaurantId.success) {
            return createApiError({
                code: 'VALIDATION_ERROR',
                message: validatedRestaurantId.error.issues[0].message,
                statusCode: 400,
            })
        }
        const reviewData = await request.json().catch(() => null);
        const validatedReviewData = reviewFormSchema.safeParse(reviewData);
        if (!validatedReviewData.success) {
            const errors = z.flattenError(validatedReviewData.error).fieldErrors;
            return createApiError({
                code: 'VALIDATION_ERROR',
                message: 'Ошибка валидации данных формы',
                statusCode: 400,
                fieldErrors: errors,
            })
        }
        const review = await postNewRestaurantReview(userId, validatedRestaurantId.data, validatedReviewData.data);
        return NextResponse.json(review, {
            status: 201,
        })

    } catch(error) {
        if (error instanceof Error && error.cause === 'REVIEW_EXISTS') {
            return createApiError({
                code: 'REVIEW_EXISTS',
                message: error.message,
                statusCode: 409
            })
        }
        console.error(error);
        return createApiError({
            code: 'INTERNAL_ERROR',
            message: 'Не удалось отправить отзыв',
            statusCode: 500,
        })
    }
}
