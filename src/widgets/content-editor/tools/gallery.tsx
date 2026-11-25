import { createRoot, type Root } from 'react-dom/client';
import type { BlockToolConstructorOptions } from '@editorjs/editorjs';

import {
    ImagesUploader,
    type TImagesUploaderItem,
} from '@/shared/ui/images-uploader/ImagesUploader';

import type { LocalImage } from '../lib/prepareLocalImage';

export type EditorImageData = {
    file:
        | { kind: 'local'; imageId: string; url: string }
        | { kind: 'remote'; mediaId: string; url: string };
};

type GalleryData = {
    images: EditorImageData[];
};

type GalleryConfig = {
    localImages: Map<string, LocalImage>;
};

export default class GalleryTool {
    private root: Root | null = null;
    private items: TImagesUploaderItem[];
    private localImages: Map<string, LocalImage>;

    constructor({
        data,
        config,
    }: BlockToolConstructorOptions<GalleryData, GalleryConfig>) {
        if (!config) {
            throw new Error('Не передана конфигурация галереи');
        }

        this.localImages = config.localImages;

        this.items = (data.images ?? []).map(({ file }, sortOrder) => {
            if (file.kind === 'remote') {
                return {
                    id: file.mediaId,
                    kind: 'remote',
                    mediaId: file.mediaId,
                    previewUrl: file.url,
                    sortOrder,
                };
            }

            const image = this.localImages.get(file.imageId);

            if (!image) {
                throw new Error('Не найден локальный файл галереи');
            }

            return {
                id: file.imageId,
                kind: 'local',
                file: image.file,
                previewUrl: image.previewUrl,
                name: image.file.name,
                size: image.file.size,
                sortOrder,
            };
        });
    }

    static get toolbox() {
        return {
            title: 'Галерея',
            icon: '<svg width="20" height="20" viewBox="0 0 24 24"><path fill="currentColor" d="M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z"/></svg>',
        };
    }

    render() {
        const container = document.createElement('div');

        this.root = createRoot(container);
        this.renderUploader();

        return container;
    }

    private handleChange = (items: TImagesUploaderItem[]) => {
        this.items = items;

        for (const item of items) {
            if (item.kind === 'local') {
                this.localImages.set(item.id, {
                    file: item.file,
                    previewUrl: item.previewUrl,
                });
            }
        }

        this.renderUploader();
    };

    private renderUploader() {
        this.root?.render(
            <ImagesUploader
                value={this.items}
                onChange={this.handleChange}
                label="Галерея"
                maxFiles={20}
                maxSize={10}
            />,
        );
    }

    save(): GalleryData {
        return {
            images: this.items.map((item) => ({
                file: item.kind === 'local'
                    ? {
                        kind: 'local',
                        imageId: item.id,
                        url: item.previewUrl,
                    }
                    : {
                        kind: 'remote',
                        mediaId: item.mediaId!,
                        url: item.previewUrl,
                    },
            })),
        };
    }

    validate(data: GalleryData) {
        return data.images.length > 0;
    }

    removed() {
        this.destroy();
    }

    destroy() {
        const root = this.root;
        this.root = null;

        if (root) {
            queueMicrotask(() => root.unmount());
        }
    }
}