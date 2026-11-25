import { NextRequest, NextResponse } from "next/server";
import { createRestaurant, getAllRestaurantsList } from "@/modules/restaurants/services/restaurant.service";
import { checkAdminAccess } from "@/modules/auth/services/auth.service";
import { createRestaurantPayloadSchema, restaurantMainImageFileSchema, restaurantGalleryImageFileSchema } from "@/modules/restaurants/models/restaurant.validators";
import { createApiError } from "@/core/error/createApiError";
import { z } from "zod";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
    try {
        const token = request.cookies.get('session')?.value;
        const access = await checkAdminAccess(token);
        if (access.status !== 'allowed') {
            const message = access.status === 'unauthorized' ? 'Требуется авторизация' : 'Недостаточно прав';
            const status = access.status === 'unauthorized' ? 401 : 403;
            const code = access.status === 'unauthorized' ? "UNAUTHORIZED" : "FORBIDDEN";
            return createApiError({
                code,
                statusCode: status,
                message,
            })
        }
        const restaurantsList = await getAllRestaurantsList();
        return NextResponse.json(restaurantsList, {
            headers: {
                'Cache-Control': 'no-store',
            }
        });

    } catch (error) {
        console.error('Get restaurants list error:', error);
        return createApiError({
            code: 'INTERNAL_ERROR',
            statusCode: 500,
            message: 'Не удалось получить список ресторанов',
        })
    }
}

export async function POST(request: NextRequest) {
    try {
        const token = request.cookies.get('session')?.value;
        const access = await checkAdminAccess(token);
        if (access.status !== 'allowed') {
            const message = access.status === 'unauthorized' ? 'Требуется авторизация' : 'Недостаточно прав';
            const status = access.status === 'unauthorized' ? 401 : 403;
            const code = access.status === 'unauthorized' ? "UNAUTHORIZED" : "FORBIDDEN";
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
        const payload: unknown = JSON.parse(payloadRaw);
        const validatedPayload = createRestaurantPayloadSchema.safeParse(payload);
        if (!validatedPayload.success) {
            return createApiError({
                code: 'VALIDATION_ERROR',
                statusCode: 400,
                message: 'Ошибка валидации данных ресторана',
                fieldErrors: z.flattenError(validatedPayload.error).fieldErrors,
            })
        }
        
        const mainImageFileRaw = formData.get('mainImage');
        const validatedMainImageFile = restaurantMainImageFileSchema.safeParse(mainImageFileRaw);
        if (!validatedMainImageFile.success) {
            return createApiError({
                code: 'VALIDATION_ERROR',
                statusCode: 400,
                message: validatedMainImageFile.error.issues[0].message,
            })
        }
        const mainImageFile = validatedMainImageFile.data;
        const galleryFiles: {
            file: File, 
            imageId: string, 
            sortOrder: number
        }[] = [];
        for (const image of validatedPayload.data.gallery) {
            const file = formData.get(`galleryFiles.${image.imageId}`);
            const validatedFile = restaurantGalleryImageFileSchema.safeParse(file);
            if (!validatedFile.success) {
                return createApiError({
                    code: 'VALIDATION_ERROR',
                    statusCode: 400,
                    message: `${validatedFile.error.issues[0].message}: ${image.imageId}`,
                })
            }
            galleryFiles.push({
                file: validatedFile.data,
                imageId: image.imageId,
                sortOrder: image.sortOrder
            })
        }
        const mainImageBuffer = Buffer.from(await mainImageFile.arrayBuffer());
        const galleryBuffers = await Promise.all(
            galleryFiles.map( async ({file, imageId, sortOrder}) => ({
                imageId: imageId,
                sortOrder: sortOrder,
                buffer: Buffer.from(await file.arrayBuffer()),
            }))
        );
        const result = await createRestaurant({
            payload: validatedPayload.data,
            mainImage: mainImageBuffer,
            galleryImages: galleryBuffers,
        })
        return NextResponse.json(result,
            { status: 201 },
        );
    } catch(error) {
        if (error instanceof SyntaxError) {
            return createApiError({
                code: 'INVALID_JSON',
                statusCode: 400,
                message: 'Некорректный JSON в данных ресторана'
            })
        }
        console.error('Create restaurant error:', error);
        return createApiError({
            code: 'INTERNAL_ERROR',
            statusCode: 500,
            message: 'Ошибка создания ресторана'
        })
    }
};

