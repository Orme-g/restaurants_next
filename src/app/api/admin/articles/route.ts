import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/modules/admin/guards/requireAdminApi";
import { createArticle, createArticleDraft } from "@/modules/articles/services/article.service";
import { createApiError } from "@/core/error/createApiError";
import { 
    articleCreatePayloadSchema,
    articleMainImageFileSchema,
    articleImagesFileSchema,
} from "@/modules/articles/models/article.validators";
import z from "zod";

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
    try {
        const access = await requireAdminApi(request);
        if (access.status !== 'allowed') {
            return access;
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
        const validatedPayloadRaw = articleCreatePayloadSchema.safeParse(payload);
        if (!validatedPayloadRaw.success) {
            return createApiError({
                code: 'VALIDATION_ERROR',
                statusCode: 400,
                message: 'Ошибка валидации данных статьи',
                fieldErrors: z.flattenError(validatedPayloadRaw.error).fieldErrors,
            });
        }
        const validatedPayload = validatedPayloadRaw.data;
        const mainImageFileRaw = formData.get('mainImage');
        let mainImageBuffer: Buffer | undefined;
        if (mainImageFileRaw !== null) {
            const validatedMainImage = articleMainImageFileSchema.safeParse(mainImageFileRaw);
            if (!validatedMainImage.success) {
                return createApiError({
                    code: 'VALIDATION_ERROR',
                    statusCode: 400,
                    message: validatedMainImage.error.issues[0].message,
                });
            }
            mainImageBuffer = Buffer.from(await validatedMainImage.data.arrayBuffer());
        }
        const content = validatedPayload.content ?? { blocks: [] };
        const contentImages = content.blocks.flatMap((block) => {
            if (block.type === 'image') {
                return [block.data];
            }
            if (block.type === 'gallery') {
                return block.data.images;
            }
            return [];
        });
        const imageIds = new Set<string>();
        for (const {file} of contentImages) {
            if (file.kind !== 'local') {
                return createApiError({
                    code: 'VALIDATION_ERROR',
                    statusCode: 400,
                    message: 'Для новой статьи требуется загрузить новые изображения',
                });
            }
            imageIds.add(file.imageId);
        }
        const articleImages: {file: File, imageId: string}[] = [];
        for (const imageId of imageIds) {
            const validatedFile = articleImagesFileSchema.safeParse(
                formData.get(`imageFiles.${imageId}`)
            )
            if (!validatedFile.success) {
                return createApiError({
                    code: 'VALIDATION_ERROR',
                    statusCode: 400,
                    message: `${validatedFile.error.issues[0].message}: ${imageId}`,
                });
            }
            articleImages.push({
                imageId,
                file: validatedFile.data,
            });
        }
        const imageFiles = await Promise.all(
            articleImages.map( async ({file, imageId}) => ({
                imageId,
                buffer: Buffer.from(await file.arrayBuffer()),
            })),
        );

        if (validatedPayload.status === 'PUBLISHED') {
            if (!mainImageBuffer) {
                return createApiError({
                    code: 'VALIDATION_ERROR',
                    statusCode: 400,
                    message: 'Отсутствует изображение для карточки статьи',
                });
            }
            if (content.blocks.length === 0) {
                return createApiError({
                    code: 'VALIDATION_ERROR',
                    statusCode: 400,
                    message: 'Отсутствует контент статьи',
                });
            }
            const result = await createArticle({payload: {...validatedPayload, content}, mainImage: mainImageBuffer, imageFiles, authorId: access.userId});
            return NextResponse.json(result, {
                status: 201,
            });
        }
        if (validatedPayload.status === 'DRAFT') {
            const result = await createArticleDraft({payload: {...validatedPayload, content}, mainImage: mainImageBuffer, imageFiles, authorId: access.userId});
            return NextResponse.json(result, {
                status: 201,
            });
        }
    } catch (error) {
        if (error instanceof SyntaxError) {
            return createApiError({
                code: 'INVALID_JSON',
                statusCode: 400,
                message: 'Некорректный JSON в данных статьи'
            })
        }
        console.error('Create article error:', error);
        return createApiError({
            code: 'INTERNAL_ERROR',
            statusCode: 500,
            message: 'Не удалось сохранить статью'
        })
    }
};
