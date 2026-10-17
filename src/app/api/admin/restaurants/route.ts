import { NextRequest, NextResponse } from "next/server";
import type { IAddRestaurantPayload } from "@/modules/restaurants/models/restaurant.types";
import { createRestaurant } from "@/modules/restaurants/services/restaurant.service";
import { checkAdminAccess } from "@/modules/auth/services/auth.service";
import { optionalNumberSchema, optionalIntegerSchema } from "@/modules/restaurants/models/restaurant.validators";
import { createApiError } from "@/core/error/createApiError";
import { ZodError } from "zod";



export const runtime = "nodejs";

export async function POST(request: NextRequest) {
    try {
        const token = request.cookies.get('session')?.value;
        const access = await checkAdminAccess(token);
        if (access !== 'allowed') {
            const message = access === 'unauthorized' ? 'Требуется авторизация' : 'Недостаточно прав';
            const status = access === 'unauthorized' ? 401 : 403;
            const code = access === 'unauthorized' ? "UNAUTHORIZED" : "FORBIDDEN";
            return createApiError({
                code,
                statusCode: status,
                message,
            })
        }
        const formData = await request.formData();
        const payloadRaw = formData.get('payload');
        if (typeof payloadRaw !== "string") {
            return createApiError({
                code: 'VALIDATION_ERROR',
                statusCode: 400,
                message: 'Не переданы данные ресторана',
            })
        }
        const payload: IAddRestaurantPayload = JSON.parse(payloadRaw);

        const validatedPayload: IAddRestaurantPayload = {
            ...payload,
            averageBill: optionalIntegerSchema.parse(payload.averageBill),
            latitude: optionalNumberSchema.parse(payload.latitude),
            longitude: optionalNumberSchema.parse(payload.longitude),
        } 
        
        const mainImageFile = formData.get('mainImage');
        if (!(mainImageFile instanceof File)) {
            return NextResponse.json(
                {
                    status: 'error',
                    message: 'Не передано главное изображение',
                },
                {status: 400},
            );
        }
        const mainImageBuffer = Buffer.from(await mainImageFile.arrayBuffer());
        const galleryFiles = validatedPayload.gallery.map((image) => {
            const file = formData.get(`galleryFiles.${image.imageId}`);
            if (!(file instanceof File)) {
                throw new Error(`Не найден файл галереи ${image.imageId}`);
            }
            return {
                file,
                imageId: image.imageId,
                sortOrder: image.sortOrder,
            };
        });
        const galleryBuffers = await Promise.all(
            galleryFiles.map( async (file) => ({
                imageId: file.imageId,
                sortOrder: file.sortOrder,
                buffer: Buffer.from(await file.file.arrayBuffer()),
            }))
        );
        const result = await createRestaurant({
            payload: validatedPayload,
            mainImage: mainImageBuffer,
            galleryImages: galleryBuffers,
        })


        return NextResponse.json(
            { 
                status: 'success', 
                message: 'Ресторан успешно создан', 
                data: result,
            },
            { status: 201 },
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
        if (error instanceof Error) {
            return NextResponse.json(
                { status: 'error', message: error.message }, 
                { status: 500 },
            );
        }
        return NextResponse.json({
            status: 'error',
            message: 'Не удалось создать ресторан',
        }, 
        {status: 500});
    }
};

