import { randomUUID } from "crypto";
import { prepareImageForObjectStorage } from "@/shared/lib/prepareImageForObjectStorage";
import { uploadObject, deleteObjectsQuietly } from "@/core/object-storage/objectStorage.service";
import { OBJECT_STORAGE_BUCKET } from "@/core/object-storage/objectStorage.client";

export interface IUploadedImage {
    bucket: string;
    key: string;
    mimeType: 'image/webp';
    sizeBytes: number;
    width: number;
    height: number;
}


export const uploadImage = async (file: Buffer, keyPrefix: string): Promise<IUploadedImage> => {
    const preparedImage = await prepareImageForObjectStorage(file, {maxWidth: 2200, maxHeight: 2200, quality: 82});
    const key = `${keyPrefix}/${randomUUID()}.${preparedImage.extension}`;
    await uploadObject({key, body: preparedImage.buffer, contentType: preparedImage.mimeType});
    return {
        bucket: OBJECT_STORAGE_BUCKET,
        key,
        mimeType: preparedImage.mimeType,
        sizeBytes: preparedImage.sizeBytes,
        width: preparedImage.width,
        height: preparedImage.height,
    };
};

export const uploadImages = async (files: Buffer[], keyPrefix: string): Promise<IUploadedImage[]> => {
    const uploadedImages = [];
    try {
        for (const file of files) {
            const uploadedImage = await uploadImage(file, keyPrefix);
            uploadedImages.push(uploadedImage);
        }
        return uploadedImages;
    } catch(error) {
        await deleteObjectsQuietly(uploadedImages.map((image) => image.key));
        throw error;
    }
}