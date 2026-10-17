import 'server-only';
// Новые импорты
import * as restaurantRepo from "../repositories/restaurant.repo";
import * as mediaRepo from "@/shared/repositories/media/media.repo";
import { randomUUID } from "crypto";
import { uploadImage, uploadImages, IUploadedImage } from "@/shared/services/media/media.service";
import { deleteObjectsQuietly } from "@/core/object-storage/objectStorage.service";
import { prisma } from "@/core/db/prisma";
import { Prisma } from "@/generated/prisma";
import { createMediaAsset } from "@/shared/repositories/media/media.repo";
import { buildImageUrl } from "@/shared/lib/buildImageUrl";
import slugify from "slugify";

import type { ICreateRestaurantPayload, IRestaurantMenuItem, IUpdateRestaurantReadyData, IUpdateRestaurantRepositoryData } from "../../../modules/restaurants/models/restaurant.types";
import type { IAddRestaurantDTO } from "../../../modules/restaurants/models/restaurant.dto";
import type { OutputData } from "@editorjs/editorjs";
import type { IRestaurantScheduleItem } from "../../../modules/restaurants/models/restaurant.types";

// Создаём новый ресторан
export async function createRestaurant(data: IAddRestaurantDTO) {
    const { payload, mainImage, galleryImages } = data;
    const uploadedKeys: string[] = []; 
    try {
        const restaurantId = randomUUID();
        const baseSlug = slugify(payload.name, {
            lower: true,
            strict: true,
            locale: "ru",
        });
        let slug = baseSlug;
        const existSlug = await restaurantRepo.getRestaurantIdBySlug(baseSlug);
        if (existSlug) {
            const shortId = restaurantId.replaceAll('-', '').slice(0, 8);
            slug = `${baseSlug}-${shortId}`;
        }
        
        const descriptionJson = JSON.parse(JSON.stringify(payload.description)) as Prisma.InputJsonValue;
        const normalizedWorkingHours = payload.workingHours.map((item) => ({
            days: item.days.trim().toLocaleLowerCase(),
            from: item.from.trim(),
            to: item.to.trim(),
        }))
        const workingHoursJson = JSON.parse(JSON.stringify(normalizedWorkingHours)) as Prisma.InputJsonValue;
        const menusJson = JSON.parse(JSON.stringify(payload.menus)) as Prisma.InputJsonValue;

        const mainImageKeyPrefix = `restaurants/${restaurantId}/main`;
        const galleryKeyPrefix = `restaurants/${restaurantId}/gallery`;

        const uploadMainImage = await uploadImage(mainImage, mainImageKeyPrefix);
        uploadedKeys.push(uploadMainImage.key);

        const uploadedGalleryImages = await uploadImages(
            galleryImages.map((image) => image.buffer),
            galleryKeyPrefix
        )
        uploadedKeys.push(...uploadedGalleryImages.map((image) => image.key));

        const uploadedGalleryWithSortOrder = uploadedGalleryImages.map((image, index) => ({
            ...image, 
            imageId: galleryImages[index].imageId,
            sortOrder: galleryImages[index].sortOrder,
        }));

        await prisma.$transaction(async (tx) => {
            const mainMediaAsset = await mediaRepo.createMediaAsset(tx, uploadMainImage);

            const preparedPayload: ICreateRestaurantPayload = {
                ...payload,
                slug,
                description: descriptionJson,
                workingHours: workingHoursJson,
                menus: menusJson,
                id: restaurantId,
                mainImageId: mainMediaAsset.id,
            }

            await restaurantRepo.createRestaurant(tx, preparedPayload);

            const uploadGalleryMediaAssets = await Promise.all(
                uploadedGalleryWithSortOrder.map((asset) => createMediaAsset(tx, asset))
            )

            await restaurantRepo.createRestaurantGallery(
                tx, 
                uploadGalleryMediaAssets.map((asset, index) => ({
                    restaurantId,
                    mediaId: asset.id,
                    sortOrder: uploadedGalleryWithSortOrder[index].sortOrder,
                }))
            )

            await restaurantRepo.createRestaurantCuisines(tx, restaurantId, payload.cuisines);
        })
        return {
            id: restaurantId,
            slug,
        }

    } catch(error) {
        await deleteObjectsQuietly(uploadedKeys);
        throw error;
    }
    
}

// Обновляем данные ресторана
export async function updateRestaurant(data: IUpdateRestaurantReadyData) {
    const {id, payload, mainImage, galleryImages} = data;
    const restaurant = await restaurantRepo.getRestaurantById(id);
    if (!restaurant) {
        return null;
    }
    if (payload.mainImage.kind === 'remote' && payload.mainImage.mediaId !== restaurant.mainImage.id) {
        throw new Error('Ошибка проверки главного изображения');
    }
    if (payload.mainImage.kind === "local" && !mainImage ) {
        throw new Error("Не передано новое главное изображение");
    }
    if (payload.cuisines.length === 0) {
        throw new Error("Не выбрана кухня ресторана");
    }
    const existingImagesFromForm = payload.gallery.filter((image) => image.kind === 'remote');
    const existingMediaIdsFromForm = new Set<string>(existingImagesFromForm.map((image) => image.mediaId));
    const mediaIdsFromDatabase = restaurant.images.map((image) => image.mediaId);
    for (const mediaId of existingMediaIdsFromForm) {
        if (!mediaIdsFromDatabase.includes(mediaId)) {
            throw new Error(`Передано некорректное изображение галереи ${mediaId}`);
        }
    }
    const removedGalleryImages = restaurant.images.filter((image) => !existingMediaIdsFromForm.has(image.mediaId));
    const descriptionJson = JSON.parse(JSON.stringify(payload.description)) as Prisma.InputJsonValue;
    const normalizedWorkingHours = payload.workingHours.map((item) => ({
            days: item.days.trim().toLocaleLowerCase(),
            from: item.from.trim(),
            to: item.to.trim(),
        }))
    const workingHoursJson = JSON.parse(JSON.stringify(normalizedWorkingHours)) as Prisma.InputJsonValue;
    const menusJson = JSON.parse(JSON.stringify(payload.menus)) as Prisma.InputJsonValue;
    const uploadedImagesKeys: string[] = [];
    const mainImageKeyPrefix = `restaurants/${id}/main`;
    const galleryKeyPrefix = `restaurants/${id}/gallery`;
    try {
        let uploadedMainImage: IUploadedImage | undefined;
        if (payload.mainImage.kind === 'local' && mainImage) {
            uploadedMainImage = await uploadImage(mainImage, mainImageKeyPrefix);
            uploadedImagesKeys.push(uploadedMainImage.key);
        }
        const galleryBuffers = galleryImages.map((image) => image.buffer);
        const uploadedGalleryImages = await uploadImages(galleryBuffers, galleryKeyPrefix);
        uploadedImagesKeys.push(...uploadedGalleryImages.map((image) => image.key));
        const newUploadedImagesWithSortOrder = uploadedGalleryImages.map((image, index) => ({
            ...image, 
            imageId: galleryImages[index].imageId,
            sortOrder: galleryImages[index].sortOrder,
        }));
        const result = await prisma.$transaction(async (tx) => {
            let newMainImageId: string | undefined;
            if (uploadedMainImage) {
                const mainMediaAsset = await mediaRepo.createMediaAsset(tx, uploadedMainImage);
                newMainImageId = mainMediaAsset.id;
            }
            const preparedData: IUpdateRestaurantRepositoryData = {
                name: payload.name,
                shortDescription: payload.shortDescription,
                address: payload.address,
                city: payload.city,
                description: descriptionJson,
                averageBill: payload.averageBill ?? null,
                workingHours: workingHoursJson,
                menus: menusJson,
                phone: payload.phone ?? null,
                latitude: payload.latitude ?? null,
                longitude: payload.longitude ?? null,
                mainImageId: newMainImageId,
            }
            await restaurantRepo.updateRestaurant(tx, id, preparedData);
            const newGalleryMediaAssets = await Promise.all(
                newUploadedImagesWithSortOrder.map((image) => mediaRepo.createMediaAsset(tx, image))
            );
            const existingGalleryData = existingImagesFromForm.map((image) => ({
                restaurantId: id,
                mediaId: image.mediaId,
                sortOrder: image.sortOrder,
            }));
            const newGalleryData = newGalleryMediaAssets.map((image, index) => ({
                restaurantId: id,
                mediaId: image.id,
                sortOrder: newUploadedImagesWithSortOrder[index].sortOrder,
            }));
            const updatedGalleryData = [...existingGalleryData, ...newGalleryData];
            await restaurantRepo.replaceRestaurantGallery(tx, id, updatedGalleryData);
            await restaurantRepo.replaceRestaurantCuisines(tx, id, payload.cuisines);
            const mediaIdsToDelete = removedGalleryImages.map((image) => image.mediaId);
            const objectKeysToDelete = removedGalleryImages.map((image) => image.media.key);
            if (uploadedMainImage) {
                mediaIdsToDelete.push(restaurant.mainImage.id);
                objectKeysToDelete.push(restaurant.mainImage.key);
            }
            await mediaRepo.deleteMediaAsset(tx, mediaIdsToDelete);
            return {
                id, 
                slug: restaurant.slug,
                objectKeysToDelete,
            };
        });
        await deleteObjectsQuietly(result.objectKeysToDelete);
        return {
            id: result.id,
            slug: result.slug,
        }
    } catch(error) {
        await deleteObjectsQuietly(uploadedImagesKeys);
        throw error;
    }
}

// Получаем данные ресторана для отображения на сайте
export async function getRestaurantProfile(slug: string) {
    const restaurant = await restaurantRepo.getRestaurantBySlug(slug);
    if (!restaurant) {
        return null;
    }
    return {
        ...restaurant,
        description: restaurant.description ? restaurant.description as unknown as OutputData : null,
        workingHours: Array.isArray(restaurant.workingHours) ? restaurant.workingHours as unknown as IRestaurantScheduleItem[] : [],
        menus: Array.isArray(restaurant.menus) ? restaurant.menus as unknown as IRestaurantMenuItem[] : [],
    };

}

// Получаем данные ресторана и готовим их для правки
export async function getRestaurantForEdit(id: string) {
    const restaurant = await restaurantRepo.getRestaurantById(id);
    if (!restaurant) {
        return null;
    };
    return {
        ...restaurant, 
        cuisines: restaurant.cuisines.map((cuisine) => cuisine.cuisineId),
        averageBill: restaurant.averageBill ?? undefined,
        phone: restaurant.phone ?? '',
        latitude: restaurant.latitude ?? undefined,
        longitude: restaurant.longitude ?? undefined,
        description: restaurant.description ? restaurant.description as unknown as OutputData : undefined,
        workingHours: Array.isArray(restaurant.workingHours) ? restaurant.workingHours as unknown as IRestaurantScheduleItem[] : [],
        menus: Array.isArray(restaurant.menus) ? restaurant.menus as unknown as IRestaurantMenuItem[] : [],
        mainImage: {
            kind: 'remote' as const,
            previewUrl: buildImageUrl(restaurant.mainImage.bucket, restaurant.mainImage.key),
            mediaId: restaurant.mainImage.id,
            key: restaurant.mainImage.key,
        },
        images: restaurant.images.map((image) => ({
            id: image.id,
            kind: 'remote' as const,
            previewUrl: buildImageUrl(image.media.bucket, image.media.key),
            mediaId: image.media.id,
            key: image.media.key,
            sortOrder: image.sortOrder
        })),
    }
}

// Получаем * последних добавленных ресторанов
export async function getNewlyAddedRestaurants(limit?: number) {
    const restaurants = await restaurantRepo.getLastAddedRestaurants(limit);
    return restaurants.map((restautant) => {
        const bucket = restautant.mainImage.bucket;
        const key = restautant.mainImage.key;
        const image = buildImageUrl(bucket, key);
        return {
            id: restautant.id,
            name: restautant.name,
            slug: restautant.slug,
            shortDescription: restautant.shortDescription,
            image,
        };
    })
};