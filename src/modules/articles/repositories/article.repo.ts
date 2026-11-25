import 'server-only';
import { prisma } from "@/core/db/prisma";
import { Prisma } from "@/generated/prisma";

// Types 
import type { ICreateArticleRepoPayload, ICreateArticleRepoDraftPayload } from '../models/article.types';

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
        },
    });
};