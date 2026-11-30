import { Prisma } from "@/generated/prisma";

import type { ICreateMediaAssetData } from "@/shared/models/media.types";

export async function createMediaAsset(
    tx: Prisma.TransactionClient,
    data: ICreateMediaAssetData,
) {
    return tx.mediaAsset.create({
        data: {
            bucket: data.bucket,
            key: data.key,
            mimeType: data.mimeType,
            sizeBytes: BigInt(data.sizeBytes),
            width: data.width,
            height: data.height,
        }
    })
}

export async function deleteMediaAsset(
    tx: Prisma.TransactionClient,
    mediaIds: string[],
) {
    return tx.mediaAsset.deleteMany({
        where: {
            id: {
                in: mediaIds,
            },
        },
    });
}