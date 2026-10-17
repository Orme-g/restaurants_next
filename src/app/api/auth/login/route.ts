import { NextRequest, NextResponse } from "next/server";

import { loginDataSchema } from "@/modules/auth/models/auth.validators";
import { loginUser } from "@/modules/auth/services/auth.service";
import { createApiError } from "@/core/error/createApiError";

import { z } from "zod";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
    try {
        const body = await request.json().catch(() => null);
        const validatedBody = loginDataSchema.safeParse(body);
        if (!validatedBody.success) {
            const errors = z.flattenError(validatedBody.error);
            return createApiError({
                code: 'VALIDATION_ERROR',
                statusCode: 400,
                message: 'Некорректные данные для входа',
                fieldErrors: errors.fieldErrors,
            });
        }
        const result = await loginUser(validatedBody.data);
        if (!result) {
            return createApiError({
                code: "UNAUTHORIZED",
                statusCode: 401,
                message: 'Неверный логин или пароль',
            })
        }
        const { session, userData } = result;
        const response = NextResponse.json(userData, { status: 200 });
        response.cookies.set("session", session.token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: 'lax',
            path: '/',
            expires: session.cookieExpiresAt,
        });

        return response;

    } catch (error) {
        console.error("Login error:", error);
        return createApiError({
            code: 'INTERNAL_ERROR',
            statusCode: 500,
            message: "Неизвестная ошибка авторизации",
        })
    }
}
