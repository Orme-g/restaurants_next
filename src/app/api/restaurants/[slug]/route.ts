import { NextRequest, NextResponse } from "next/server";
import { getRestaurantBySlug } from "@/modules/restaurants/repositories/restaurant.repo";
import { createApiError } from "@/core/error/createApiError";

export const runtime = "nodejs";

export async function GET(_reg: NextRequest, {params}: {params: Promise<{slug: string}>}) {
    try {
        const { slug } = await params;
        const data = await getRestaurantBySlug(slug);
        if (!data) {
            return createApiError({
                code: 'NOT_FOUND',
                statusCode: 404,
                message: 'Ресторае не найден',
            });
        }
        return NextResponse.json(data, { status: 200 })
    } catch (error) {
        console.error(error);
        return createApiError({
            code: 'INTERNAL_ERROR',
            statusCode: 500,
            message: 'Не удалось загрузить данные ресторана',
        })
    }
}