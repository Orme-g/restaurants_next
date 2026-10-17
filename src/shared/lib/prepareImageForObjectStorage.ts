import "server-only";
import sharp from "sharp";

export type TPreparedImage = {
    buffer: Buffer;
    mimeType: 'image/webp';
    extension: 'webp';
    width: number;
    height: number;
    sizeBytes: number;
}

type TPrepareOptions = {
    maxWidth?: number;
    maxHeight?: number;
    quality?: number;
}

export const prepareImageForObjectStorage = async ( input: Buffer, 
    { 
        maxWidth = 2200, maxHeight = 2200, quality = 82 
    }: TPrepareOptions ): Promise<TPreparedImage> => {
    const { data, info } = await sharp(input)
    .autoOrient()
    .resize({
        width: maxWidth,
        height: maxHeight,
        fit: 'inside',
        withoutEnlargement: true,
    })
    .webp({
        quality,
        effort: 4,
        preset: 'photo',
        smartSubsample: true,
    })
    .toBuffer({
        resolveWithObject: true,
    });

    return {
        buffer: data,
        width: info.width,
        height: info.height,
        sizeBytes: info.size,
        mimeType: "image/webp",
        extension: "webp",
    };
};