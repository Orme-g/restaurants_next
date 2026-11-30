import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/modules/admin/guards/requireAdminApi";
import { createApiError } from "@/core/error/createApiError";
import { updateArticle } from "@/modules/articles/services/article.service";
import { z } from 'zod';
import { 
    articleIdSchema, 
    articleUpdatePayloadSchema, 
    articleMainImageFileSchema, 
    articleImagesFileSchema 
} from "@/modules/articles/models/article.validators";

import type { EditorImageData } from "@/widgets/content-editor/tools/gallery";

export const runtime = 'nodejs';

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const access = await requireAdminApi(request);
        if (access.status !== 'allowed') {
            return access;
        }
        const { id } = await params;
        const validatedId = articleIdSchema.safeParse(id);
        if (!validatedId.success) {
            return createApiError({
                code: 'VALIDATION_ERROR',
                statusCode: 400,
                message: validatedId.error.issues[0].message,
            });
        }
        const formData = await request.formData();
        const payloadRaw = formData.get('payload');
        if (typeof payloadRaw !== "string") {
            return createApiError({
                code: 'VALIDATION_ERROR',
                statusCode: 400,
                message: 'Не переданы данные статьи',
            });
        }
        const payload: unknown = JSON.parse(payloadRaw);
        const validatedPayloadRaw = articleUpdatePayloadSchema.safeParse(payload);
        if (!validatedPayloadRaw.success) {
            return createApiError({
                code: 'VALIDATION_ERROR',
                statusCode: 400,
                message: 'Ошибка валидации данных статьи',
                fieldErrors: z.flattenError(validatedPayloadRaw.error).fieldErrors,
            });
        }
        const validatedPayload = validatedPayloadRaw.data;
        const content = validatedPayload.content;
        if (validatedPayload.status === "PUBLISHED" && !content?.blocks.length) {
            return createApiError({
                code: 'VALIDATION_ERROR',
                statusCode: 400,
                message: 'Отсутствует контент статьи',
            });
        }
        let mainImageBuffer: Buffer | undefined;
        if (validatedPayload.mainImage?.kind === 'local') {
            const mainImageFile = formData.get('mainImage');
            const validatedFile = articleMainImageFileSchema.safeParse(mainImageFile);
            if (!validatedFile.success) {
                return createApiError({
                    code: 'VALIDATION_ERROR',
                    statusCode: 400,
                    message: validatedFile.error.issues[0].message,
                });
            }
            mainImageBuffer = Buffer.from(await validatedFile.data.arrayBuffer());
        }
        const contentImages: EditorImageData[] = (content?.blocks ?? []).flatMap((block) => {
            if (block.type === 'image') {
                return [block.data];
            }
            if (block.type === 'gallery') {
                return block.data.images;
            }
            return [];
        });
        const imageIds = new Set(contentImages?.flatMap(({file}) => file.kind === 'local' ? [file.imageId] : []));
        const imageFiles: { imageId: string; buffer: Buffer; }[] = [];
        for (const imageId of imageIds) {
            const validatedFile = articleImagesFileSchema.safeParse(
                formData.get(`imageFiles.${imageId}`),
            );

            if (!validatedFile.success) {
                return createApiError({
                    code: 'VALIDATION_ERROR',
                    statusCode: 400,
                    message: `${validatedFile.error.issues[0].message}: ${imageId}`,
                });
            }

            imageFiles.push({
                imageId,
                buffer: Buffer.from(await validatedFile.data.arrayBuffer()),
            });
        }
        const result = await updateArticle({
            id,
            payload: validatedPayload,
            mainImage: mainImageBuffer,
            imageFiles,
        });
        if (result === null) {
            return createApiError({
                code: 'NOT_FOUND',
                statusCode: 404,
                message: 'Статья не найдена',
            });
        }
        return NextResponse.json(result, {
            status: 200,
        });

    } catch (error) {
        if (error instanceof SyntaxError) {
            return createApiError({
                code: 'INVALID_JSON',
                statusCode: 400,
                message: 'Некорректный JSON в данных статьи',
            });
        }
        console.error('Update article error:', error);
        return createApiError({
            code: 'INTERNAL_ERROR',
            statusCode: 500,
            message: 'Не удалось сохранить изменения статьи',
        });
    }
};