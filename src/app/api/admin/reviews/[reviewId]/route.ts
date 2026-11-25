import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { checkAdminAccess } from "@/modules/auth/services/auth.service";
import { createApiError } from "@/core/error/createApiError";
import { reviewIdSchema, reviewModerationSchema } from "@/modules/reviews/models/review.validators";
import { moderateReview } from "@/modules/reviews/services/reviews.services";
import z from "zod";

import { Prisma } from "@/generated/prisma";

export const runtime = 'nodejs'; 

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ reviewId: string }> }) {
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
        const { reviewId } = await params;
        const validatedReviewId = reviewIdSchema.safeParse(reviewId);
        if (!validatedReviewId.success) {
            return createApiError({
                code: 'VALIDATION_ERROR',
                statusCode: 400,
                message: validatedReviewId.error.issues[0].message,
            });
        }
        const body = await request.json().catch(() => null);
        const validatedModerationBody = reviewModerationSchema.safeParse(body);
        if (!validatedModerationBody.success) {
            const errors = z.flattenError(validatedModerationBody.error);
            return createApiError({
                code: 'VALIDATION_ERROR',
                statusCode: 400,
                message: 'Некорректные данные модерации',
                fieldErrors: errors.fieldErrors,
            });
        }
        const { status, moderationComment, expectedUpdatedAt } = validatedModerationBody.data;
        const result = await moderateReview(
            validatedReviewId.data, 
            status, 
            moderationComment, 
            new Date(expectedUpdatedAt),
        );
        if (result.restaurantSlug !== null) {
            revalidatePath(`/restaurants/${result.restaurantSlug}`);
        }
        return NextResponse.json(result, {
            headers: {
                'Cache-Control': 'no-store',
            }
        });
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError) {
            if (error.code === 'P2025') {
                return createApiError({
                    code: 'DATA_STALE',
                    statusCode: 409,
                    message: 'Отзыв изменён, уже обработан или удалён. Обновите список.',
                });
            }
            if (error.code === 'P2034') {
                return createApiError({
                    code: 'CONFLICT',
                    statusCode: 409,
                    message: 'Конфликт параллельных изменений. Повторите действие.',
                })
            }
        }
        console.error('Moderation review error:', error);
        return createApiError({
            code: 'INTERNAL_ERROR',
            statusCode: 500,
            message: 'Ошибка модерации отзыва'
        })
    }
};