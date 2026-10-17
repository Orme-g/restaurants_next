"use client";

/* eslint-disable @next/next/no-img-element */

/* 
Универсальный компонент добавления и редактирования изображения. 
Новое изображение передаётся с kind: local и передаёт файл, загруженное изображение
имеет kind: remote, самого файла изображения не имеет. 
*/

import React, { useEffect, useId, useMemo, useRef } from "react";
import clsx from "clsx";
import { formatFileSize } from "@/shared/lib/formatFileSize";

import { IconClose } from "@/shared/icons/IconClose";

import styles from "./SingleImageUploader.module.scss";

type TSingleImageUploaderBaseItem = {
    previewUrl: string;
    name?: string;
    size?: number;
    type?: string;
    exceedsMaxSize?: boolean;
};

export type TSingleImageUploaderLocalItem = TSingleImageUploaderBaseItem & {
    kind: "local";
    file: File;
};

export type TSingleImageUploaderRemoteItem = TSingleImageUploaderBaseItem & {
    kind: "remote";
    file?: never;
    key?: string;
    mediaId?: string;
};

export type TSingleImageUploaderItem =
    | TSingleImageUploaderLocalItem
    | TSingleImageUploaderRemoteItem;

type TSingleImageUploaderProps = {
    value: TSingleImageUploaderItem | null;
    onChange: (item: TSingleImageUploaderItem | null) => void;
    label?: string;
    buttonText?: string;
    replaceButtonText?: string;
    accept?: string;
    maxSize?: number;
    className?: string;
    error?: string;
};

const isLocalItem = (item: TSingleImageUploaderItem): item is TSingleImageUploaderLocalItem =>
    item.kind === "local";

const normalizeItem = (
    item: TSingleImageUploaderItem | null,
    maxSize: number
): TSingleImageUploaderItem | null => {
    if (!item) {
        return null;
    }

    return {
        ...item,
        exceedsMaxSize:
            isLocalItem(item) || typeof item.size === "number"
                ? (item.size ?? 0) > maxSize * 1024 * 1024
                : false,
    };
};

export const SingleImageUploader: React.FC<TSingleImageUploaderProps> = ({
    value,
    onChange,
    label = "Изображение",
    buttonText = "Загрузить изображение",
    replaceButtonText = "Заменить изображение",
    accept = "image/*",
    maxSize = 15,
    className,
    error,
}) => {
    const inputId = useId();
    const inputRef = useRef<HTMLInputElement | null>(null);
    const itemRef = useRef<TSingleImageUploaderItem | null>(null);
    const currentItem = useMemo<TSingleImageUploaderItem | null>(
        () => normalizeItem(value, maxSize),
        [value, maxSize]
    );

    useEffect(() => {
        if (
            itemRef.current &&
            isLocalItem(itemRef.current) &&
            (!currentItem ||
                !isLocalItem(currentItem) ||
                currentItem.previewUrl !== itemRef.current.previewUrl)
        ) {
            URL.revokeObjectURL(itemRef.current.previewUrl);
        }

        itemRef.current = currentItem;
    }, [currentItem]);

    useEffect(() => {
        return () => {
            if (itemRef.current && isLocalItem(itemRef.current)) {
                URL.revokeObjectURL(itemRef.current.previewUrl);
            }
        };
    }, []);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];

        if (!file) {
            return;
        }

        onChange(
            normalizeItem(
                {
                    kind: "local",
                    file,
                    previewUrl: URL.createObjectURL(file),
                    name: file.name,
                    size: file.size,
                    type: file.type,
                },
                maxSize
            )
        );

        event.target.value = "";
    };

    const handleRemove = () => {
        onChange(null);
    };

    const activeError = currentItem?.exceedsMaxSize
        ? `Изображение превышает лимит в ${maxSize}мб`
        : error;

    return (
        <div className={clsx(styles["single-image-uploader"], className)}>
            <div className={styles["single-image-uploader__header"]}>
                <label className={styles["single-image-uploader__label"]} htmlFor={inputId}>
                    {label}
                </label>
                <button
                    className={styles["single-image-uploader__button"]}
                    type="button"
                    onClick={() => inputRef.current?.click()}
                >
                    {currentItem ? replaceButtonText : buttonText}
                </button>
                <input
                    ref={inputRef}
                    className={styles["single-image-uploader__input"]}
                    id={inputId}
                    type="file"
                    accept={accept}
                    onChange={handleFileChange}
                />
            </div>

            {currentItem ? (
                <div
                    className={clsx(
                        styles["single-image-uploader__preview-card"],
                        activeError && styles["single-image-uploader__preview-card--error"]
                    )}
                >
                    <img
                        className={styles["single-image-uploader__preview"]}
                        src={currentItem.previewUrl}
                        alt={currentItem.name ?? "uploaded image"}
                    />
                    <button
                        className={styles["single-image-uploader__remove"]}
                        type="button"
                        aria-label={`Удалить ${currentItem.name ?? "изображение"}`}
                        onClick={handleRemove}
                    >
                        <IconClose />
                    </button>
                    <div className={styles["single-image-uploader__meta"]}>
                        <span className={styles["single-image-uploader__name"]}>
                            {currentItem.name ?? "Изображение"}
                        </span>
                        {typeof currentItem.size === "number" ? (
                            <span
                                className={clsx(
                                    styles["single-image-uploader__size"],
                                    activeError && styles["single-image-uploader__size--error"]
                                )}
                            >
                                {formatFileSize(currentItem.size)}
                            </span>
                        ) : null}
                    </div>
                </div>
            ) : (
                <button
                    className={clsx(
                        styles["single-image-uploader__empty"],
                        activeError && styles["single-image-uploader__empty--error"]
                    )}
                    type="button"
                    onClick={() => inputRef.current?.click()}
                >
                    <span>Выберите изображение</span>
                    <span>Максимальный размер изображения {maxSize}мб</span>
                </button>
            )}
            {activeError ? (
                <p className={styles["single-image-uploader__error"]}>
                    {activeError}
                </p>
            ) : null}
        </div>
    );
};
