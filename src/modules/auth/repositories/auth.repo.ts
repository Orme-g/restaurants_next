import "server-only";

import { prisma } from '@/core/db/prisma';

export async function createSession(userId: string, tokenHash: string, expiresAt: Date) {
    return await prisma.session.create({
        data: {
            userId,
            tokenHash,
            expiresAt,
        }
    });
};

export async function getSessionByTokenHash(tokenHash: string) {
    return await prisma.session.findUnique({
        where: {
            tokenHash,
        },
        select: {
            id: true,
            expiresAt: true,
            lastUsedAt: true,
            createdAt: true,
            userId: true,
        },
    });
}

export async function updateSession(id: string, expiresAt: Date, lastUsedAt: Date) {
    return await prisma.session.updateMany({
        where: {
            id,
        },
        data: {
            expiresAt,
            lastUsedAt,
        },
    });
}

export async function deleteSession(tokenHash: string) {
    return await prisma.session.deleteMany({
        where: {
            tokenHash,
        },
    });
}

export async function deleteUserSessions(userId: string) {
    return await prisma.session.deleteMany({
        where: {
            userId,
        },
    });
}

export async function deleteExpiredSessions() {
    return await prisma.session.deleteMany({
        where: {
            expiresAt: {
                lte: new Date(),
            },
        },
    });
}
