import "server-only";

import { S3Client } from '@aws-sdk/client-s3';

const getRequiredEnvValue = (key: string): string => {
    const value = process.env[key];
    if (!value) {
        throw new Error(`ENV переменная ${key} не найдена`);
    }
    return value;
};

export const OBJECT_STORAGE_BUCKET = getRequiredEnvValue("YANDEX_OBJECT_STORAGE_BUCKET");

export const objectStorageClient = new S3Client({
    region: getRequiredEnvValue("YANDEX_OBJECT_STORAGE_REGION"),
    endpoint: getRequiredEnvValue("YANDEX_OBJECT_STORAGE_ENDPOINT"),
    credentials: {
        accessKeyId: getRequiredEnvValue("YANDEX_OBJECT_STORAGE_ACCESS_KEY_ID"),
        secretAccessKey: getRequiredEnvValue("YANDEX_OBJECT_STORAGE_SECRET_ACCESS_KEY"),
    },
});