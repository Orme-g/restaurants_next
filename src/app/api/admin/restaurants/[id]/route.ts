import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { checkAdminAccess } from "@/modules/auth/services/auth.service";
import { updateRestaurant } from "@/modules/restaurants/services/restaurant.service";
import { createApiError } from "@/core/error/createApiError";
import { z } from "zod";
import { restaurantIdSchema, updateRestaurantPayloadSchema, restaurantMainImageFileSchema, restaurantGalleryImageFileSchema } from "@/modules/restaurants/models/restaurant.validators";

export const runtime = "nodejs";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const token = request.cookies.get('session')?.value;
        const access = await checkAdminAccess(token);
        if ( access.status !== 'allowed' ) {
            const message = access.status === 'unauthorized' ? 'Требуется авторизация' : 'Недостаточно прав';
            const status = access.status === 'unauthorized' ? 401 : 403;
            const code = access.status === 'unauthorized' ? "UNAUTHORIZED" : "FORBIDDEN";
            return createApiError({
                code,
                statusCode: status,
                message,
            })
        }
        const { id } = await params;
        const validatedRestaurantId = restaurantIdSchema.safeParse(id);
        if (!validatedRestaurantId.success) {
            return createApiError({
                code: 'VALIDATION_ERROR',
                statusCode: 400,
                message: validatedRestaurantId.error.issues[0].message,
            });
        }
        const formData = await request.formData();
        const payloadRaw = formData.get('payload');
        if (typeof payloadRaw !== "string") {
            return createApiError({
                code: 'VALIDATION_ERROR',
                statusCode: 400,
                message: 'Не переданы данные ресторана',
            })
        };
        const payload: unknown = JSON.parse(payloadRaw);
        const validatedPayload = updateRestaurantPayloadSchema.safeParse(payload);
        if (!validatedPayload.success) {
            return createApiError({
                code: 'VALIDATION_ERROR',
                statusCode: 400,
                message: 'Ошибка валидации данных ресторана',
                fieldErrors: z.flattenError(validatedPayload.error).fieldErrors,
            })
        }
        let mainImageBuffer: Buffer | undefined;
        if (validatedPayload.data.mainImage.kind === 'local') {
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
            mainImageBuffer = Buffer.from(await mainImageFile.arrayBuffer());
        };
        const galleryBuffers: {
            imageId: string;
            sortOrder: number;
            buffer: Buffer;
        }[] = [];

        for (const image of validatedPayload.data.gallery) {
            if (image.kind !== 'local') {
                continue;
            };
            const file = formData.get(`galleryFiles.${image.imageId}`);
            const validatedFile = restaurantGalleryImageFileSchema.safeParse(file);
            if (!validatedFile.success) {
                return createApiError({
                    code: 'VALIDATION_ERROR',
                    statusCode: 400,
                    message: `${validatedFile.error.issues[0].message}: ${image.imageId}`,
                })
            }
            galleryBuffers.push({
                imageId: image.imageId,
                sortOrder: image.sortOrder,
                buffer: Buffer.from(await validatedFile.data.arrayBuffer()),
            });
        }
        const result = await updateRestaurant({
            id: validatedRestaurantId.data,
            payload: validatedPayload.data,
            mainImage: mainImageBuffer,
            galleryImages: galleryBuffers,
        });
        if (result === null) {
            return createApiError({
                code: 'NOT_FOUND',
                statusCode: 404,
                message: 'Ресторан не найден',
            })
        };
        revalidatePath(`/restaurants/${result.slug}`);
        return NextResponse.json(result,
            { status: 200 },
        );

    } catch(error) {
        if (error instanceof SyntaxError) {
            return createApiError({
                code: 'INVALID_JSON',
                statusCode: 400,
                message: 'Некорректный JSON в данных ресторана'
            })
        }
        console.error('Update restaurant error:', error);
        return createApiError({
            code: 'INTERNAL_ERROR',
            statusCode: 500,
            message: 'Ошибка редактирования ресторана'
        })
    }

}