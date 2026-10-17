import { NextRequest, NextResponse } from "next/server";

import { invalidateSession } from "@/modules/auth/services/auth.service";
import { createApiError } from "@/core/error/createApiError";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
    const token = request.cookies.get('session')?.value;
    try {
        if (token) {
            await invalidateSession(token);
        }
    } catch(error) {
        console.error('Logout error: ', error);
        const response = createApiError({
            code: 'INTERNAL_ERROR',
            statusCode: 500,
            message: 'Не удалось удалить сессию',
        })
        response.headers.set("Cache-Control", "no-store");
        return response;
    }
    const response = NextResponse.json(
        { message: 'Выход выполнен успешно' },
        {
            status: 200,
            headers: {
                "Cache-Control": "no-store",
            },
        }
    );
    response.cookies.delete('session');
    return response;
}
