import { NextRequest, NextResponse } from "next/server";
import { optionalNumberSchema, optionalIntegerSchema } from "@/modules/restaurants/models/restaurant.validators";
import { checkAdminAccess } from "@/modules/auth/services/auth.service";
import { updateRestaurant } from "@/modules/restaurants/services/restaurant.service";
import { createApiError } from "@/core/error/createApiError";
import { ZodError } from "zod";

// Types
import type { IEditRestaurantPayload } from "@/modules/restaurants/models/restaurant.types";

export const runtime = "nodejs";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const token = request.cookies.get('session')?.value;
        const access = await checkAdminAccess(token);
        if ( access !== 'allowed' ) {
            const message = access === 'unauthorized' ? 'Требуется авторизация' : 'Недостаточно прав';
            const status = access === 'unauthorized' ? 401 : 403;
            const code = access === 'unauthorized' ? "UNAUTHORIZED" : "FORBIDDEN";
            return createApiError({
                code,
                statusCode: status,
                message,
            })
        }
        const { id } = await params;
        const formData = await request.formData();
        const payloadRaw = formData.get('payload');
        if (typeof payloadRaw !== "string") {
            return createApiError({
                code: 'VALIDATION_ERROR',
                statusCode: 400,
                message: 'Не переданы данные ресторана',
            })
        };
        const payload: IEditRestaurantPayload = JSON.parse(payloadRaw);
        const validatedPayload: IEditRestaurantPayload = {
            ...payload,
            averageBill: optionalIntegerSchema.parse(payload.averageBill),
            latitude: optionalNumberSchema.parse(payload.latitude),
            longitude: optionalNumberSchema.parse(payload.longitude),
        };
        let mainImageBuffer: Buffer | undefined;
        if (validatedPayload.mainImage.kind === 'local') {
            const mainImageFile = formData.get('mainImage');
            if (!(mainImageFile instanceof File)) {
                return NextResponse.json(
                    { 
                        status: 'error',
                        message: 'Не передано новое главное изображение',
                    },
                    { status: 400 },
                );
            }
            mainImageBuffer = Buffer.from(await mainImageFile.arrayBuffer());
        };
        const galleryBuffers: {
            imageId: string;
            sortOrder: number;
            buffer: Buffer;
        }[] = [];

        for (const image of validatedPayload.gallery) {
            if (image.kind !== 'local') {
                continue;
            };
            const file = formData.get(`galleryFiles.${image.imageId}`);
            if (!(file instanceof File)) {
                return NextResponse.json(
                    { 
                        status: 'error',
                        message: `Не найден файл ${image.imageId}`,
                    },
                    { status: 400 },
                );
            }
            galleryBuffers.push({
                imageId: image.imageId,
                sortOrder: image.sortOrder,
                buffer: Buffer.from(await file.arrayBuffer()),
            });
        }
        const result = await updateRestaurant({
            id,
            payload: validatedPayload,
            mainImage: mainImageBuffer,
            galleryImages: galleryBuffers,
        });
        if (!result) {
            return createApiError({
                code: 'NOT_FOUND',
                statusCode: 404,
                message: 'Ресторан не найден',
            })
        };
        return NextResponse.json(
            {
                status: 'success',
                message: 'Ресторан успешно обновлён',
                data: result,
            },
            { status: 200 },
        );

    } catch(error) {
        if (error instanceof ZodError) {
            return NextResponse.json(
                { 
                    status: 'error',
                    message: 'Ошибка валидации данных',
                    errors: error.issues,
                },
                {
                    status: 400
                },
            )
        }
        return NextResponse.json({
            status: 'error',
            message: 'Не удалось обновить ресторан',
        }, 
        {status: 500});
    }

}