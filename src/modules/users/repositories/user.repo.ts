import "server-only";
import { prisma } from "@/core/db/prisma";

// Types
import type { ICreateUserRepoData } from "../models/user.types";

export async function findUserCredentialsByUsername(username: string) {
    return await prisma.user.findUnique({
        where: {
            username,
        },
        select: {
            id: true,
            passwordHash: true,
        },
    });
}

export async function findAuthUserById(id: string) {
    return await prisma.user.findUnique({
        where: {
            id,
        },
        select: {
            id: true,
            name: true,
            surname: true,
            username: true,
            email: true,
            role: true,
            avatar: {
                select: {
                    bucket: true,
                    key: true,
                }
            }
        }
    })
}

export async function createUser(data: ICreateUserRepoData) {
    return await prisma.user.create({
        data,
    });
}

export async function findFavoriteRestaurantsIds(userId: string) {
    return await prisma.userFavoriteRestaurant.findMany({
        where: {
            userId,
        },
        select: {
            restaurantId: true,
        },
    });
}

export async function addFavoriteRestaurant(userId: string, restaurantId: string) {
    return await prisma.userFavoriteRestaurant.upsert({
        where: {
            userId_restaurantId: {
                userId,
                restaurantId,
            },
        },
        update: {},
        create: {
            userId,
            restaurantId,
        },
        select: {
            restaurantId: true,
        },
    });
}

export async function removeFavoriteRestaurant(userId: string, restaurantId: string) {
    return await prisma.userFavoriteRestaurant.deleteMany({
        where: {
            userId,
            restaurantId,
        },
    });
}
