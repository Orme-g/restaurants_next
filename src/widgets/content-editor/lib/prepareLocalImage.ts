export interface LocalImage {
    file: File;
    previewUrl: string;
}

export async function prepareLocalImage(file: File, images: Map<string, LocalImage>) {
    const imageId = crypto.randomUUID();
    const previewUrl = URL.createObjectURL(file);
    images.set(imageId, {file, previewUrl});
    return {
        success: 1,
        file: {
            kind: 'local',
            imageId,
            url: previewUrl,
        }
    };
}