import 'server-only';

import * as articlesRepo from '../repositories/article.repo';
import { IUploadedImage, uploadImage, uploadImages } from "@/shared/services/media/media.service";
import { deleteObjectsQuietly } from "@/core/object-storage/objectStorage.service";
import { createMediaAsset, deleteMediaAsset } from '@/shared/repositories/media/media.repo';
import { prisma } from "@/core/db/prisma";
import { buildImageUrl } from "@/shared/lib/buildImageUrl";
import { randomUUID } from "crypto";
import slugify from "slugify";

// Types
import type { 
    ICreateArticleDTO, 
    ICreateArticleDraftDTO, 
    ICreateArticleDraftResponseDTO,
    ICreateArticlePublishResponseDTO, 
    IArticleForEditDTO, 
    IUpdateArticleDTO, 
    IUpdateArticleResponseDTO 
} from '../models/article.dto';
import type { TSingleImageUploaderRemoteItem } from '@/shared/ui/single-image-uploader/SingleImageUploader';
import type { ICreateArticleRepoPayload, ICreateArticleRepoDraftPayload, IUpdateArticleRepoPayload } from '../models/article.types';
import type { Prisma, MediaAsset } from "@/generated/prisma";
import type { EditorImageData } from '@/widgets/content-editor/tools/gallery';
import type { TEditorContent } from '@/shared/models/editor.validators';

export async function createArticle(data: ICreateArticleDTO): Promise<ICreateArticlePublishResponseDTO> {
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
            const content = payload.content;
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
                status: 'PUBLISHED',
            }
        });
    } catch(error) {
        await deleteObjectsQuietly(uploadedKeys);
        throw error;
    }

};

export async function createArticleDraft(data: ICreateArticleDraftDTO): Promise<ICreateArticleDraftResponseDTO> {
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
            const content = payload.content ?? { blocks: [] };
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
                type: payload.type,
                content: contentJson,
                authorId,
                mainImageId: mainMediaAsset?.id ?? null,
                status: 'DRAFT',
                publishedAt: null,
                images: {
                    create: contentMediaAssets.map((media) => ({ mediaId: media.id})),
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
                status: 'DRAFT',
                slug: null,
            };
        });

    } catch (error) {
        await deleteObjectsQuietly(uploadedKeys);
        throw error;
    }
}

export async function getArticleForEdit(id: string): Promise<IArticleForEditDTO | null> {
    const article = await articlesRepo.getArticleById(id);
    if (!article) {
        return null;
    }
    let preparedMainImage: TSingleImageUploaderRemoteItem | null = null;
    const mainImageRaw = article.mainImage;
    if (mainImageRaw) {
        preparedMainImage = {
            kind: 'remote',
            previewUrl: buildImageUrl(mainImageRaw.bucket, mainImageRaw.key),
            mediaId: mainImageRaw.id,
            key: mainImageRaw.key
        }
    }
    return {
        id: article.id,
        title: article.title,
        slug: article.slug,
        shortDescription: article.shortDescription,
        content: article.content ? article.content as unknown as TEditorContent : undefined,
        type: article.type,
        status: article.status,
        mainImage: preparedMainImage,
        restaurants: article.restaurants.map(({restaurant}) => restaurant.id),
        topics: article.topics.map(({topic}) => topic.id),
        publishedAt: article.publishedAt,
    }
};

export async function updateArticle(data: IUpdateArticleDTO): Promise<IUpdateArticleResponseDTO | null> {
    const { id, payload, mainImage, imageFiles } = data;
    const article = await articlesRepo.getArticleById(id);
    if (!article) {
        return null;
    }
    if (payload.mainImage?.kind === 'remote' && payload.mainImage.mediaId !== article.mainImageId) {
        throw new Error('Ошибка проверки обложки статьи');
    }
    if (payload.mainImage?.kind === 'local' && !mainImage) {
        throw new Error('Не передана файл обложки статьи');
    };
    let slug = article.slug;
    if (payload.status === 'PUBLISHED' && !slug) {
        const shortId = id.replaceAll('-', '').slice(0, 8);
        const baseSlug = slugify(payload.title, {
            lower: true,
            strict: true,
            locale: "ru",
        }) || `article-${shortId}`;
        const existingArticle = await articlesRepo.getArticleIdBySlug(baseSlug);
        if (existingArticle) {
            slug = `${baseSlug}-${shortId}`;
        } else {
            slug = baseSlug;
        }
    }
    const uploadedKeys: string[] = []; 
    const objectKeysToDelete: string[] = [];
    let updatedArticle: IUpdateArticleResponseDTO;
    const mainImageKeyPrefix = `articles/${id}/main`;
    const galleryKeyPrefix = `articles/${id}/content`;
    try {
        let uploadedMainImage: IUploadedImage | undefined;
        if (payload.mainImage?.kind === 'local' && mainImage) {
            uploadedMainImage = await uploadImage(mainImage, mainImageKeyPrefix);
            uploadedKeys.push(uploadedMainImage.key);
        }
        const uploadedContentImages = await uploadImages(
            imageFiles.map((file) => file.buffer), 
            galleryKeyPrefix,
        );
        uploadedKeys.push(...uploadedContentImages.map((image) => image.key));
        updatedArticle = await prisma.$transaction( async (tx) => {
            let mainImageId = payload.mainImage?.kind === 'remote' ? payload.mainImage.mediaId : null;
            if (uploadedMainImage) {
                const mainMediaAsses = await createMediaAsset(tx, uploadedMainImage);
                mainImageId = mainMediaAsses.id;
            }
            const contentMediaAssets = await Promise.all(
                uploadedContentImages.map((image) => createMediaAsset(tx, image)),
            );
            const mediaByImageId = new Map(
                contentMediaAssets.map((media, index) => [
                    imageFiles[index].imageId,
                    media,
                ]),
            );
            const existingMediaById = new Map(
                article.images.map(({media}) => [media.id, media]),
            );
            const contentMediaIds = new Set<string>();
            const replaceImage = (image: EditorImageData) => {
                const media = image.file.kind === 'remote' ? existingMediaById.get(image.file.mediaId) : mediaByImageId.get(image.file.imageId);
                if (!media) {
                    throw new Error('Не найдено изображение статьи или оно ей не принадлежит');
                }
                contentMediaIds.add(media.id);
                return {
                    ...image,
                    file: {
                        kind: 'remote' as const,
                        mediaId: media.id,
                        url: buildImageUrl(media.bucket, media.key),
                    },
                };
            };
            const content = payload.content ?? { blocks: [] };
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
            }),
        };
        const contentJson = JSON.parse(JSON.stringify(preparedContent)) as Prisma.InputJsonValue;
        const preparedImages = Array.from(contentMediaIds);
        const preparedTopics = Array.from(new Set(payload.topics));
        const preparedRestaurants = Array.from(new Set(payload.restaurants));
        const preparedPublishedAt = payload.status === 'PUBLISHED' && !article.publishedAt ? new Date : article.publishedAt;
        const preparedPayload: IUpdateArticleRepoPayload = {
            title: payload.title,
            slug,
            shortDescription: payload.shortDescription ?? '',
            content: contentJson,
            type: payload.type,
            status: payload.status,
            mainImageId,
            publishedAt: preparedPublishedAt,
            images: {
                deleteMany: {},
                create: preparedImages.map((mediaId) => ({mediaId})),
            },
            topics: {
                deleteMany: {},
                create: preparedTopics.map((topicId) => ({topicId})),
            },
            restaurants: {
                deleteMany: {},
                create: preparedRestaurants.map((restaurantId) => ({restaurantId})),
            },
        };
        const result = await articlesRepo.updateArticle(tx, id, preparedPayload);

        const previousMedia = article.images.map((image) => image.media);
        if (article.mainImage) {
            previousMedia.push(article.mainImage);
        }
        const removedMedia = previousMedia.filter((media) => media.id !== mainImageId && !contentMediaIds.has(media.id));
        await deleteMediaAsset(tx, removedMedia.map((media) => media.id));
        objectKeysToDelete.push(...removedMedia.map((media) => media.key));
        return result;
        });
    } catch (error) {
        await deleteObjectsQuietly(uploadedKeys);
        throw error;
    }
    await deleteObjectsQuietly(objectKeysToDelete);
    return updatedArticle;
}