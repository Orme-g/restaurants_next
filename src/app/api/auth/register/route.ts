import { NextRequest, NextResponse } from "next/server";
import { registerUser } from "@/modules/auth/services/auth.service";
import { registerDataSchema } from "@/modules/auth/models/auth.validators";
import { Prisma } from "@/generated/prisma";
import { createApiError } from "@/core/error/createApiError";

import { z } from "zod";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
    try {
        const body = await request.json().catch(() => null);
        const validatedBody = registerDataSchema.safeParse(body);
        if (!validatedBody.success) {
            const errors = z.flattenError(validatedBody.error);
            return createApiError({
                code: 'VALIDATION_ERROR',
                statusCode: 400,
                message: 'Ошибка валидации данных регистрации',
                fieldErrors: errors.fieldErrors,
            })
        }
        await registerUser(validatedBody.data);
        return NextResponse.json({ message: "Регистрация прошла успешно" }, { status: 201 });
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
            return createApiError({
                code: 'USER_EXISTS',
                statusCode: 409,
                message: 'Пользователь с таким никнеймом или почтой уже существует',
            })
        }
        console.error('Register error', error);
        return createApiError({
            code: 'INTERNAL_ERROR',
            statusCode: 500,
            message: 'Неизвестная ошибка регистрации',
        })
    }
}
