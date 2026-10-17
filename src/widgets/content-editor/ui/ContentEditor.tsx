'use client';

import React, { useEffect, useRef } from "react";

import type EditorJS from "@editorjs/editorjs";
import type { OutputData, ToolConstructable } from "@editorjs/editorjs";

import styles from './ContentEditor.module.scss';
import clsx from "clsx";

export type TContentEditorApi = {
    save: () => Promise<OutputData>;
    clear: () => Promise<void>;
}

interface IContentEditorProps {
    label?: string;
    errors?: string[];
    initialData?: OutputData;
    onReady?: (editorApi: TContentEditorApi | null) => void;
}

export const ContentEditor: React.FC<IContentEditorProps> = ({label, errors, initialData, onReady}) => {
    const holderRef = useRef<HTMLDivElement | null>(null);
    const editorRef = useRef<EditorJS | null>(null);
    const hasErrors = errors && errors.length > 0;
    useEffect(() => {
        let isMounted = true;
        const initEditor = async () => {
            if (!holderRef.current || editorRef.current) {
                return;
            }
            const [
                {default: EditorJS},
                {default: Header},
                {default: List},
                {default: Quote},
            ] = await Promise.all([
                import('@editorjs/editorjs'),
                import('@editorjs/header'),
                import('@editorjs/list'),
                import('@editorjs/quote'),
            ]);
            if (!isMounted || !holderRef.current) {
                return;
            }
            const editor = new EditorJS({
                holder: holderRef.current,
                data: initialData,
                autofocus: false,
                placeholder: 'Описание ресторана',
                tools: {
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
                }
            });
            editorRef.current = editor;
            onReady?.({
                save: async () => {
                    await editor.isReady;
                    return editor.save();
                },
                clear: async () => {
                    await editor.isReady;
                    return editor.clear();
                },
            });
        };
        void initEditor();
        return () => {
            isMounted = false;
            onReady?.(null);
            if (editorRef.current) {
                editorRef.current.destroy();
                editorRef.current = null;
            }
        };
    }, [onReady, initialData]);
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
