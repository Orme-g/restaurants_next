import 'server-only';
import { prisma } from "@/core/db/prisma";
import type { INewReviewRepoData, TUpdateReviewRepoData } from '../models/review.types';

export async function findUserReviewForRestaurant(authorId: string, restaurantId: string) {
    return await prisma.review.findUnique({
        where: {
            authorId_restaurantId: {
                authorId,
                restaurantId,
            },
        },
        select: {
            id: true,
            authorId: true,
            status: true,
            negativeText: true,
            positiveText: true,
            rating: true,
            createdAt: true,
            updatedAt: true,
            author: {
                select: {
                    username: true,
                    avatar: {
                        select: {
                            key: true,
                            bucket: true,
                        },
                    },
                    _count: {
                        select: {
                            reviews: {
                                where: {
                                    status: "PUBLISHED",
                                },
                            },
                        },
                    },
                },
            },
        },
    })
}

export async function findRestaurantReviews(restaurantId: string, cursor?: string) {
    return await prisma.review.findMany({
        where: {
            restaurantId,
            status: 'PUBLISHED',
        },
        orderBy: [
            { createdAt: 'desc' },
            { id: 'desc' },    
        ],
        take: 13,
        skip: cursor ? 1 : 0,
        cursor: cursor ? { id: cursor } : undefined,
        select: {
            id: true,
            authorId: true,
            positiveText: true,
            negativeText: true,
            rating: true,
            status: true,
            createdAt: true,
            updatedAt: true,
            author: {
                select: {
                    username: true,
                    avatar: {
                        select: {
                            key: true,
                            bucket: true,
                        },
                    },
                _count: {
                    select: {
                        reviews: {
                            where: {
                                status: "PUBLISHED",
                            },
                        },
                    },
                },
                },
            },
        },
    })
}

export async function createReview(data: INewReviewRepoData) {
    return await prisma.review.create({
        data,
        select: {
            id: true,
            authorId: true,
            status: true,
            negativeText: true,
            positiveText: true,
            rating: true,
            createdAt: true,
            updatedAt: true,
            author: {
                select: {
                    username: true,
                    avatar: {
                        select: {
                            key: true,
                            bucket: true,
                        },
                    },
                    _count: {
                        select: {
                            reviews: {
                                where: {
                                    status: "PUBLISHED",
                                },
                            },
                        },
                    },
                },
            },
        },
    });
}

export async function updateUserReview(authorId: string, restaurantId: string, data: TUpdateReviewRepoData ) {
    return await prisma.review.update({
        where: {
            authorId_restaurantId: {
                authorId,
                restaurantId,
            },
        },
        data: {
            ...data,
            status: 'PENDING',
        },
        select: {
            id: true,
            authorId: true,
            status: true,
            negativeText: true,
            positiveText: true,
            rating: true,
            createdAt: true,
            updatedAt: true,
            author: {
                select: {
                    username: true,
                    avatar: {
                        select: {
                            key: true,
                            bucket: true,
                        },
                    },
                    _count: {
                        select: {
                            reviews: {
                                where: {
                                    status: "PUBLISHED",
                                },
                            },
                        },
                    },
                },
            },
        }
    })
}