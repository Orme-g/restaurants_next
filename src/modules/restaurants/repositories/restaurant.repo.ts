import 'server-only';
import { prisma } from "@/core/db/prisma";
import { Prisma } from "@/generated/prisma";
import type { ICreateRestaurantPayload, IUpdateRestaurantRepositoryData } from "@/modules/restaurants/models/restaurant.types";

export async function getRestaurantById(id: string) {
    return await prisma.restaurant.findUnique({
        where: { 
            id,
        },
        include: {
            mainImage: true,
            images: {
                include: {
                    media: true,
                },
                orderBy: {
                    sortOrder: 'asc',
                },
            },
            cuisines: {
                select: {
                    cuisineId: true,
                },
            },
        },
    });
}

export async function getRestaurantBySlug(slug: string) {
    return await prisma.restaurant.findUnique({
        where: {
            slug,
        },
        include: {
            images: {
                include: {
                    media: true,
                },
                orderBy: {
                    sortOrder: 'asc',
                },
            },
            cuisines: {
                select: {
                    cuisine: {
                        select: {
                            id: true,
                            name: true,
                            slug: true,
                        },
                    },
                },
            },

        }
    });
}

export async function getRestaurantIdBySlug(slug: string) {
    return await prisma.restaurant.findUnique({
        where: {
            slug,
        }, 
        select: {
            id: true,
        },
    });
}

export async function getLastAddedRestaurants(limit = 6) {
    return await prisma.restaurant.findMany({
        take: limit,
        orderBy: {
            createdAt: 'desc',
        },
        select: {
            id: true,
            slug: true,
            shortDescription: true,
            name: true,
            mainImage: {
                select: {
                    bucket: true,
                    key: true,
                }
            },
        }
    });
};

export async function createRestaurant(
    tx: Prisma.TransactionClient,
    data: ICreateRestaurantPayload,
) {
    return tx.restaurant.create({
        data: {
            id: data.id,
            slug: data.slug,
            name: data.name,
            shortDescription: data.shortDescription,
            description: data.description,
            address: data.address,
            averageBill: data.averageBill,
            workingHours: data.workingHours,
            menus: data.menus,
            phone: data.phone,
            city: data.city,
            latitude: data.latitude,
            longitude: data.longitude,
            mainImageId: data.mainImageId,
        }
    })
};

interface IGalleryImageData {
    restaurantId: string;
    mediaId: string;
    sortOrder: number;
};

export async function createRestaurantGallery(
    tx: Prisma.TransactionClient,
    data: IGalleryImageData[]
) {
    if (data.length === 0) {
        return;
    }
    return tx.restaurantImage.createMany({
        data,
    })
};

export async function createRestaurantCuisines(
    tx: Prisma.TransactionClient,
    restaurantId: string,
    cuisinesIds: string[],
) {
    if (cuisinesIds.length === 0) {
        return;
    }
    return tx.restaurantCuisine.createMany({
        data: cuisinesIds.map((cuisineId) => ({
            restaurantId, 
            cuisineId,
        })),
    })
};

export async function updateRestaurant(
    tx: Prisma.TransactionClient,
    id: string,
    data: IUpdateRestaurantRepositoryData,
) {
    return tx.restaurant.update({
        where: {
            id,
        }, 
        data: {
            name: data.name,
            shortDescription: data.shortDescription,
            description: data.description,
            address: data.address,
            averageBill: data.averageBill,
            workingHours: data.workingHours,
            menus: data.menus,
            phone: data.phone,
            city: data.city,
            latitude: data.latitude,
            longitude: data.longitude,
            mainImageId: data.mainImageId,
        },
    });
}

export async function replaceRestaurantGallery(
    tx: Prisma.TransactionClient,
    restaurantId: string,
    data: IGalleryImageData[],
) {
    await tx.restaurantImage.deleteMany({
        where: {
            restaurantId,
        },
    });
    if (data.length === 0) {
        return;
    }
    return tx.restaurantImage.createMany({
        data,
    })
}

export async function replaceRestaurantCuisines(
    tx: Prisma.TransactionClient,
    restaurantId: string,
    cuisinesIds: string[],
) {
    await tx.restaurantCuisine.deleteMany({
        where: {
            restaurantId,
        },
    });
    return await tx.restaurantCuisine.createMany({
        data: cuisinesIds.map((cuisineId) => ({
            restaurantId,
            cuisineId,
        })),
    });
}
