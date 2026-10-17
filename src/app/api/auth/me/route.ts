import { NextRequest, NextResponse } from "next/server";
import { validateSessionToken } from "@/modules/auth/services/auth.service";
import { getAuthUserById } from "@/modules/users/services/user.service";
import { createApiError } from "@/core/error/createApiError";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
    try {
        const token = request.cookies.get('session')?.value;

        const userId = token ? await validateSessionToken(token) : null;
        const user = userId ? await getAuthUserById(userId) : null;

        const response = NextResponse.json(
            user,
            { 
                status: 200,
                headers: {
                "Cache-Control": "no-store",
                }
            },
        );

        if (token && !user) {
            response.cookies.delete('session');
        }

        return response;

    } catch (error) {
        console.error("Get auth user data error:", error);
        return createApiError({
            code: 'INTERNAL_ERROR',
            statusCode: 500,
            message: "Не удалось проверить авторизацию",
        });
    }
}
