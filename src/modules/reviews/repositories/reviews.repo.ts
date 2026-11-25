import 'server-only';
import { prisma } from "@/core/db/prisma";
import type { Prisma, ReviewStatus } from '@/generated/prisma';
import type { INewReviewRepoData, TUpdateReviewRepoData } from '../models/review.types';
import type { TReviewCursor } from '../models/review.validators';

export async function getUserReviewBaseData(authorId: string, restaurantId: string, tx?: Prisma.TransactionClient) {
    const db = tx ?? prisma;
    return db.review.findUniqueOrThrow({
        where: {
            authorId_restaurantId: {
                authorId,
                restaurantId,
            }
        },
        select: {
            id: true,
            status: true,
        }
    })
};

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
            moderationComment: true,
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

export async function findRestaurantReviews(restaurantId: string, cursor?: TReviewCursor) {
    return await prisma.review.findMany({
        where: {
            restaurantId,
            status: 'PUBLISHED',
            OR: cursor ? [
                { updatedAt: { lt: cursor.updatedAt } },
                { updatedAt: cursor.updatedAt, id: { lt: cursor.id } },
            ] : undefined,
        },
        orderBy: [
            { updatedAt: 'desc' },
            { id: 'desc' },    
        ],
        take: 13,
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
            moderationComment: true,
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

export async function updateUserReview(tx: Prisma.TransactionClient, authorId: string, restaurantId: string, data: TUpdateReviewRepoData) {
    return await tx.review.update({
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
            moderationComment: true,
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

export async function findPendingReviews(cursor?: TReviewCursor) {
    return prisma.review.findMany(({
        where: {
            status: 'PENDING',
            OR: cursor ? [
                { updatedAt: { lt: cursor.updatedAt } },
                { updatedAt: cursor.updatedAt, id: { lt: cursor.id } },
            ] : undefined,
        },
        orderBy: [
            { updatedAt: 'desc' },
            { id: 'desc' },    
        ],
        take: 21, 

        select: {
            id: true,
            positiveText: true,
            negativeText: true,
            rating: true,
            status: true,
            moderationComment: true,
            createdAt: true,
            updatedAt: true,
            restaurant: {
                select: {
                    id: true,
                    name: true,
                    slug: true,
                },
            },
            author: {
                select: {
                    id: true,
                    username: true,
                }
            }
        }
    }))
}

export async function getRatingFromReviews(
    tx: Prisma.TransactionClient,
    restaurantId: string,
) {
    return tx.review.aggregate({
        where: {
            restaurantId,
            status: 'PUBLISHED',
        },
        _avg: {
            rating: true,
        },
        _count: {
            _all: true,
        },
    });
}

export async function updateReviewStatus(
    tx: Prisma.TransactionClient, 
    reviewId: string, 
    status: "PUBLISHED" | "REJECTED",
    moderationComment: string | null,
    expectedUpdatedAt: Date,
) {
    return tx.review.update({
        where: {
            id: reviewId,
            status: 'PENDING',
            updatedAt: expectedUpdatedAt,
        },
        data: {
            status,
            moderationComment,
        },
        select: {
            id: true,
            restaurantId: true,
            status: true,
        }
    })
};

export async function countReviewsByStatus(status: ReviewStatus) {
    return prisma.review.count({
        where: {
            status,
        },
    });
}