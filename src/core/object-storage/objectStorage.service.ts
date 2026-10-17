import "server-only";
import { DeleteObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { OBJECT_STORAGE_BUCKET, objectStorageClient } from "./objectStorage.client";

type TUploadedObjectParams = {
    key: string;
    body: Buffer;
    contentType: string;
};

export const uploadObject = async ({
    key,
    body,
    contentType,
}: TUploadedObjectParams): Promise<void> => {
    await objectStorageClient.send(
        new PutObjectCommand({
            Bucket: OBJECT_STORAGE_BUCKET,
            Key: key,
            Body: body,
            ContentType: contentType,
            CacheControl: "public, max-age=31536000, immutable",
        })
    );
};

export const deleteObject = async (key: string): Promise<void> => {
    await objectStorageClient.send(
        new DeleteObjectCommand({
            Bucket: OBJECT_STORAGE_BUCKET,
            Key: key,
        })
    );
};

export const deleteObjectsQuietly = async (keys: string[]): Promise<void> => {
    await Promise.allSettled(keys.map((key) => deleteObject(key)));
};
