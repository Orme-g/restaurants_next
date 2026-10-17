export const buildImageUrl = (bucket: string, key: string): string => {
    const endpoint = process.env.YANDEX_OBJECT_STORAGE_ENDPOINT;
    if (!endpoint) {
        throw new Error('Image storage endpoint is not set');
    }
    return `${endpoint}/${bucket}/${key}`;
};