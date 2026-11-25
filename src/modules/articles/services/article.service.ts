import 'server-only';

import * as articlesRepo from '../repositories/article.repo';
import { IUploadedImage, uploadImage, uploadImages } from "@/shared/services/media/media.service";
import { deleteObjectsQuietly } from "@/core/object-storage/objectStorage.service";
import { createMediaAsset } from '@/shared/repositories/media/media.repo';
import { prisma } from "@/core/db/prisma";
import { buildImageUrl } from "@/shared/lib/buildImageUrl";
import { randomUUID } from "crypto";
import slugify from "slugify";

// Types
import type { ICreateArticleDTO, ICreateArticleDraftDTO, ICreateArticleResponseDTO, TCreateArticleDraftResponseDTO } from '../models/article.dto';
import type { ICreateArticleRepoPayload, ICreateArticleRepoDraftPayload } from '../models/article.types';
import type { Prisma, MediaAsset } from "@/generated/prisma";
import type { EditorImageData } from '@/widgets/content-editor/tools/gallery';
import type { OutputData } from "@editorjs/editorjs";

export async function createArticle(data: ICreateArticleDTO): Promise<ICreateArticleResponseDTO> {
    const {payload, authorId, mainImage, imageFiles} = data;
    const uploadedKeys: string[] = []; 
    try {
        const articleId = randomUUID();
        const shortId = articleId.replaceAll('-', '').slice(0, 8);
        const baseSlug = slugify(payload.title, {
            lower: true,
            strict: true,
            locale: "ru",
        });
        let slug = baseSlug === '' ? `article-${shortId}` : baseSlug;
        const existingArticle = await articlesRepo.getArticleIdBySlug(slug);
        if (existingArticle) {
            slug = `${slug}-${shortId}`;
        }
        const mainImageKeyPrefix = `articles/${articleId}/main`;
        const galleryKeyPrefix = `articles/${articleId}/content`;
        const uploadedMainImage = await uploadImage(mainImage, mainImageKeyPrefix);
        uploadedKeys.push(uploadedMainImage.key);
        const uploadedContentImages = await uploadImages(
            imageFiles.map((image) => image.buffer), 
            galleryKeyPrefix
        );
        uploadedKeys.push(...uploadedContentImages.map((image) => image.key));
        const uploadedContentImagesWithIds = uploadedContentImages.map((image, index) => ({
            ...image, 
            imageId: imageFiles[index].imageId,
        }));
        return await prisma.$transaction(async (tx) => {
            const mainMediaAsset = await createMediaAsset(tx, uploadedMainImage);
            const contentMediaAssets = await Promise.all(
                uploadedContentImagesWithIds.map((image) => createMediaAsset(tx, image)),
            );
            const mediaByImageId = new Map(
                contentMediaAssets.map((media, index) => [
                    uploadedContentImagesWithIds[index].imageId,
                    {
                        mediaId: media.id, url: buildImageUrl(media.bucket, media.key)
                    }
                ]),
            );
            const replaceImage = (image: EditorImageData) => {
                if (image.file.kind !== 'local') {
                    throw new Error ('Ошибка изображения. Для новой статьи требуется новое изображение.')
                }
                const media = mediaByImageId.get(image.file.imageId);
                if (!media) {
                    throw new Error (`Не найдено сохраненное изображенние ${image.file.imageId}`);
                }
                return {
                    ...image,
                    file: {
                        kind: 'remote' as const,
                        ...media,
                    },
                };
            };
            const content = payload.content as unknown as OutputData;
            const preparedContent = {
                ...content, 
                blocks: content.blocks.map((block) => {
                    if (block.type === 'image') {
                        return {
                            ...block,
                            data: replaceImage(block.data),
                        };
                    }
                    if (block.type === 'gallery') {
                        return {
                            ...block,
                            data: {
                                ...block.data, 
                                images: block.data.images.map(replaceImage),
                            },
                        };
                    }
                    return block;
                })
            };
            const contentJson = JSON.parse(JSON.stringify(preparedContent)) as Prisma.InputJsonValue;
            const preparedTopics = Array.from(new Set(payload.topics));
            const preparedRestaurants = Array.from(new Set(payload.restaurants));
            const preparedPayload: ICreateArticleRepoPayload = {
                id: articleId,
                title: payload.title,
                slug,
                shortDescription: payload.shortDescription,
                type: payload.type,
                content: contentJson,
                authorId,
                mainImageId: mainMediaAsset.id,
                status: 'PUBLISHED',
                publishedAt: new Date(),
                images: {
                    create: contentMediaAssets.map((media) => ({ mediaId: media.id}))
                },
                topics: {
                    create: preparedTopics.map((topicId) => ({topicId})),
                },
                restaurants: {
                    create: preparedRestaurants.map((restaurantId) => ({restaurantId})),
                },
            };
            const createdArticle = await articlesRepo.createArticle(tx, preparedPayload);
            return {
                id: createdArticle.id,
                title: createdArticle.title,
                slug,
            }
        });
    } catch(error) {
        await deleteObjectsQuietly(uploadedKeys);
        throw error;
    }

};

export async function createArticleDraft(data: ICreateArticleDraftDTO): Promise<TCreateArticleDraftResponseDTO> {
    const {payload, authorId, mainImage, imageFiles} = data;
    const uploadedKeys: string[] = []; 
    try {
        const articleId = randomUUID();
        const mainImageKeyPrefix = `articles/${articleId}/main`;
        const galleryKeyPrefix = `articles/${articleId}/content`;
        let uploadedMainImage: IUploadedImage | undefined;
        if (mainImage) {
            uploadedMainImage = await uploadImage(mainImage, mainImageKeyPrefix);
            uploadedKeys.push(uploadedMainImage.key);
        }
        const uploadedContentImages = await uploadImages(
            imageFiles.map((image) => image.buffer), 
            galleryKeyPrefix
        );
        uploadedKeys.push(...uploadedContentImages.map((image) => image.key));
        const uploadedContentImagesWithIds = uploadedContentImages.map((image, index) => ({
            ...image, 
            imageId: imageFiles[index].imageId,
        }));
        return await prisma.$transaction( async (tx) => {
            let mainMediaAsset: MediaAsset | undefined;
            if (uploadedMainImage) {
                mainMediaAsset = await createMediaAsset(tx, uploadedMainImage);
            }
            const contentMediaAssets = await Promise.all(
                uploadedContentImagesWithIds.map((image) => createMediaAsset(tx, image)),
            );
            const mediaByImageId = new Map(
                contentMediaAssets.map((media, index) => [
                    uploadedContentImagesWithIds[index].imageId,
                    {
                        mediaId: media.id, url: buildImageUrl(media.bucket, media.key)
                    }
                ]),
            );
            const replaceImage = (image: EditorImageData) => {
                if (image.file.kind !== 'local') {
                    throw new Error ('Ошибка изображения. Для новой статьи требуется новое изображение.')
                }
                const media = mediaByImageId.get(image.file.imageId);
                if (!media) {
                    throw new Error (`Не найдено сохраненное изображенние ${image.file.imageId}`);
                }
                return {
                    ...image,
                    file: {
                        kind: 'remote' as const,
                        ...media,
                    },
                };
            };
            const content = (payload.content ?? { blocks: [] }) as unknown as OutputData;
            const preparedContent = {
                ...content, 
                blocks: content.blocks.map((block) => {
                    if (block.type === 'image') {
                        return {
                            ...block,
                            data: replaceImage(block.data),
                        };
                    }
                    if (block.type === 'gallery') {
                        return {
                            ...block,
                            data: {
                                ...block.data, 
                                images: block.data.images.map(replaceImage),
                            },
                        };
                    }
                    return block;
                })
            };
            const contentJson = JSON.parse(JSON.stringify(preparedContent)) as Prisma.InputJsonValue;
            const preparedTopics = Array.from(new Set(payload.topics));
            const preparedRestaurants = Array.from(new Set(payload.restaurants));
            const preparedPayload: ICreateArticleRepoDraftPayload = {
                id: articleId,
                title: payload.title,
                slug: null,
                shortDescription: payload.shortDescription ?? '',
                type: payload.type ?? null,
                content: contentJson,
                authorId,
                mainImageId: mainMediaAsset?.id ?? null,
                status: 'DRAFT',
                publishedAt: null,
                images: {
                    create: contentMediaAssets.map((media) => ({ mediaId: media.id}))
                },
                topics: {
                    create: preparedTopics.map((topicId) => ({topicId})),
                },
                restaurants: {
                    create: preparedRestaurants.map((restaurantId) => ({restaurantId})),
                },
            };
            const createdArticleDraft = await articlesRepo.createArticleDraft(tx, preparedPayload);
            return {
                id: createdArticleDraft.id,
                title: createdArticleDraft.title,
            };
        });

    } catch (error) {
        await deleteObjectsQuietly(uploadedKeys);
        throw error;
    }
}