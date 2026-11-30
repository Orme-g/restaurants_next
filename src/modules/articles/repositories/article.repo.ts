import 'server-only';
import { prisma } from "@/core/db/prisma";
import { Prisma } from "@/generated/prisma";

// Types 
import type { ICreateArticleRepoPayload, ICreateArticleRepoDraftPayload, IUpdateArticleRepoPayload } from '../models/article.types';

export async function getArticleById(id: string) {
    return prisma.article.findUnique({
        where: {
            id,
        },
        include: {
            mainImage: true,
            images: {
                include: {
                    media: true,
                },
            },
            topics: {
                select: {
                    topic: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                },
            },
            restaurants: {
                select: {
                    restaurant: {
                        select: {
                            id: true,
                            name: true,
                            address: true,
                        }
                    }
                },
            },
        },
        
    })
}

export async function getArticleIdBySlug(slug: string) {
    return prisma.article.findUnique({
        where: {
            slug,
        },
        select: {
            id: true,
        },
    });
}

export async function createArticle(
    tx: Prisma.TransactionClient,
    data: ICreateArticleRepoPayload,
) {
    return tx.article.create({
        data,
        select: {
            id: true,
            title: true,
            slug: true,
            status: true,
        }
    });
}

export async function createArticleDraft(
    tx: Prisma.TransactionClient,
    data: ICreateArticleRepoDraftPayload,
) {
    return tx.article.create({
        data,
        select: {
            id: true,
            title: true,
            status: true,
        },
    });
};

export async function updateArticle(
    tx: Prisma.TransactionClient,
    id: string,
    data: IUpdateArticleRepoPayload,
) {
    return tx.article.update({
        where: {
            id,
        },
        data,
        select: {
            id: true,
            title: true,
            slug: true,
        }
    })
};