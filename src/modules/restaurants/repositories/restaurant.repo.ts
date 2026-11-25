import 'server-only';
import { prisma } from "@/core/db/prisma";
import { Prisma } from "@/generated/prisma";
import type { ICreateRestaurantPayload, IUpdateRestaurantRepositoryData } from "@/modules/restaurants/models/restaurant.types";

export async function getAllRestaurantsList() {
    return await prisma.restaurant.findMany({
        select: {
            id: true,
            name: true,
            address: true,
        },
        orderBy: {
            name: 'asc',
        },
    })
}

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
            images: data.images,
            cuisines: data.cuisines,
        },
        select: {
            id: true,
            slug: true,
            name: true,
        }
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
            images: data.images,
            cuisines: data.cuisines,
        },
    });
}

export async function updateRestaurantRating(
    tx: Prisma.TransactionClient,
    restaurantId: string,
    averageRating: number,
    ratingCount: number,
) {
    return tx.restaurant.update({
        where: {
            id: restaurantId,
        },
        data: {
            averageRating, 
            ratingCount,
        },
        select: {
            id: true,
            slug: true,
            averageRating: true,
            ratingCount: true,
        },
    });
}

export async function findRestaurantByName(query: string, cursor?: string) {
    const search = query.replace(/[\\%_]/g, '\\$&');
    return prisma.restaurant.findMany({
        where:{
            name: {
                contains: search,
                mode: 'insensitive',
            },
        },
        orderBy: [
            { name: 'asc' },
            { id: 'asc' },
        ],
        cursor: cursor ? { id: cursor } : undefined,
        skip: cursor ? 1 : 0,
        take: 31,
        select: {
            id: true,
            name: true,
            slug: true,
            address: true,
        },
    });
}
