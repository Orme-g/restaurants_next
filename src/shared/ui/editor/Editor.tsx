"use client";

import { useEffect, useRef } from "react";
import EditorJS from "@editorjs/editorjs";
import Header from "@editorjs/header";
import Image from "@editorjs/image";
import List from "@editorjs/list";
import Quote from "@editorjs/quote";

import styles from "./Editor.module.scss";

const Editor = () => {
    const ref = useRef<EditorJS | null>(null);
    useEffect(() => {
        if (ref.current) return;
        ref.current = new EditorJS({
            holder: "editorjs",
            tools: {
                header: {
                    // @ts-expect-error Header type mismatch
                    class: Header,
                    inlineToolbar: ["bold", "italic", "link"],
                    config: { placeholder: "Заголовок" },
                },
                image: Image,
                list: List,
                quote: Quote,
            },
        });
        return () => {
            ref.current?.destroy();
            ref.current = null;
        };
    }, []);
    return <div id="editorjs" className={styles["editor__container"]}></div>;
};

export default Editor;
