'use client';

import React, { useEffect, useRef } from "react";

import type EditorJS from "@editorjs/editorjs";
import type { ToolConstructable } from "@editorjs/editorjs";
import type { TEditorContent } from "@/shared/models/editor.validators";

// Helpers
import { prepareLocalImage } from '../lib/prepareLocalImage';
import { getLocalImageFiles } from "../lib/gelLocalImageFiles";
import { editorContentSchema } from "@/shared/models/editor.validators";

import styles from './ContentEditor.module.scss';
import clsx from "clsx";

// Types
import type { LocalImage } from "../lib/prepareLocalImage";

export type Tools = 'Header' | 'List' | 'Quote' | 'Image' | 'Gallery';

export type TContentEditorApi = {
    save: () => Promise<TEditorContent>;
    getImageFiles: (data: TEditorContent) => Map<string, File>;
    clear: () => Promise<void>;
}

interface IContentEditorProps {
    label?: string;
    errors?: string[];
    placeholder?: string;
    initialData?: TEditorContent;
    onReady?: (editorApi: TContentEditorApi | null) => void;
    tools?: Tools[];
}



export const ContentEditor: React.FC<IContentEditorProps> = ({label, errors, placeholder = 'Контент', tools = ['Header', 'List', 'Quote'], initialData, onReady}) => {
    const holderRef = useRef<HTMLDivElement | null>(null);
    const editorRef = useRef<EditorJS | null>(null);
    const hasErrors = errors && errors.length > 0;
    const toolKeys = tools.join(',').toLowerCase();
    useEffect(() => {
        let isMounted = true;
        const localImages = new Map<string, LocalImage>();
        const initEditor = async () => {
            if (!holderRef.current || editorRef.current) {
                return;
            }
            const [
                {default: EditorJS},
                {default: Header},
                {default: List},
                {default: Quote},
                {default: ImageTool},
                {default: GalleryTool},
            ] = await Promise.all([
                import('@editorjs/editorjs'),
                import('@editorjs/header'),
                import('@editorjs/list'),
                import('@editorjs/quote'),
                import('@editorjs/image'),
                import('../tools/gallery'),
            ]);
            const allTools = {
                header: {
                    class: Header as unknown as ToolConstructable,
                    inlineToolbar: true,
                    config: {
                        levels: [3],
                        defaultLevel: 3,
                        placeholder: 'Заголовок',
                    },
                },
                list: {
                    class: List as unknown as ToolConstructable,
                    inlineToolbar: true,
                },
                quote: {
                    class: Quote as unknown as ToolConstructable,
                    inlineToolbar: true,
                    config: {
                        quotePlaceholder: 'Введите цитату',
                        captionPlaceholder: 'Автор / источник',
                    }
                },
                image: {
                    class: ImageTool as unknown as ToolConstructable,
                    config: {
                        types: 'image/*',
                        captionPlaceholder: 'Подпись к изображению (необязательно)',
                        features: {
                            caption: true,
                        },
                        uploader: {
                            uploadByFile: (file: File) => prepareLocalImage(file, localImages),
                            uploadByUrl: async () => {
                                throw new Error('Добавляйте изображения файлом');
                            },
                        },
                    },
                },
                gallery: {
                    class: GalleryTool,
                    config: {
                        localImages,
                    },
                },
            };
            if (!isMounted || !holderRef.current) {
                return;
            }
            const selectedTools = toolKeys.split(',');
            const activeTools = Object.fromEntries(
                Object.entries(allTools).filter(([tool]) => selectedTools.includes(tool))
            );
            const editor = new EditorJS({
                holder: holderRef.current,
                data: initialData,
                autofocus: false,
                placeholder,
                tools: activeTools,
            });
            editorRef.current = editor;
            await editor.isReady;
            if (!isMounted) {
                return;
            }
            onReady?.({
                save: async () => {
                    const data = await editor.save();
                    return editorContentSchema.parse(data);
                },
                getImageFiles: (data) => getLocalImageFiles(data, localImages),
                clear: async () => {
                    await editor.blocks.clear();

                    for (const image of localImages.values()) {
                        URL.revokeObjectURL(image.previewUrl);
                    }

                    localImages.clear();
                },
            });
        };
        void initEditor().catch((error) => {
            console.error('Ошибка инициализации редактора', error);
        });
        return () => {
            isMounted = false;
            onReady?.(null);

            const editor = editorRef.current;
            editorRef.current = null;

            if (editor) {
                void editor.isReady
                    .then(() => editor.destroy())
                    .catch(() => undefined);
            }

            for (const image of localImages.values()) {
                URL.revokeObjectURL(image.previewUrl);
            }

            localImages.clear();
        };
    }, [onReady, initialData, placeholder, toolKeys]);
    return (
        <div className={clsx(
            styles["editor"],
            hasErrors && styles["is-error"],
            )}>
            { label && <label className={styles["editor__label"]}>{label}</label> }
            <div className={styles["editor__body"]} ref={holderRef}></div>
            {hasErrors && 
                <div className={styles["editor__errors"]}>
                    {errors.map((error, index) => <p key={index} className={styles["editor__error"]}>{error}</p>)}
                </div>
            }
        </div>
    )
};
