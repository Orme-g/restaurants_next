import type { OutputData } from "@editorjs/editorjs";
import type { LocalImage } from "./prepareLocalImage";
import type { EditorImageData } from "../tools/gallery";

export function getLocalImageFiles(data: OutputData, localImages: Map<string, LocalImage>): Map<string, File> {
    const files = new Map<string, File>();
    const images: EditorImageData[] = [];
    for (const block of data.blocks) {
        if (block.type === 'image') {
            images.push(block.data);
        } else if (block.type === 'gallery') {
            images.push(...block.data.images);
        }
    }
    for (const { file } of images) {
        if (file.kind !== 'local') continue;

        const image = localImages.get(file.imageId);

        if (!image) {
            throw new Error('Не найден локальный файл изображения');
        }

        files.set(file.imageId, image.file);
    }
    return files;
}