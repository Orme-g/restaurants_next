"use client";

/* 
Универсальный компонент для работы с галереями.
Работают: сортировка изображений, добавление, удаление.
Создаёт новые галереи и так же может редактировать существующие, для 
этого у каждого изображения используется поле kind: local/remote. 
Имеет встроенную валидацию размера изображений, так же принимает внешние ошибки.
Внутренние ошибки имеют больший приоритет. 
 */
/* eslint-disable @next/next/no-img-element */

import React, { useEffect, useId, useMemo, useRef } from "react";
import {
    closestCenter,
    DndContext,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    type DragEndEvent,
} from "@dnd-kit/core";
import {
    arrayMove,
    rectSortingStrategy,
    SortableContext,
    sortableKeyboardCoordinates,
    useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { IconClose } from "@/shared/icons/IconClose";
import { formatFileSize } from "@/shared/lib/formatFileSize";
import clsx from "clsx";

import styles from "./ImagesUploader.module.scss";

type TImagesUploaderBaseItem = {
    id: string;
    previewUrl: string;
    name?: string;
    size?: number;
    type?: string;
    sortOrder: number;
    exceedsMaxSize?: boolean;
};

export type TImagesUploaderLocalItem = TImagesUploaderBaseItem & {
    kind: "local";
    file: File;
};

export type TImagesUploaderRemoteItem = TImagesUploaderBaseItem & {
    kind: "remote";
    file?: never;
    key?: string;
    mediaId?: string;
};

export type TImagesUploaderItem = TImagesUploaderLocalItem | TImagesUploaderRemoteItem;

type TImagesUploaderProps = {
    value: TImagesUploaderItem[];
    onChange: (items: TImagesUploaderItem[]) => void;
    label?: string;
    buttonText?: string;
    maxFiles?: number;
    maxSize?: number;
    accept?: string;
    className?: string;
    error?: string;
};

type TSortableImageProps = {
    item: TImagesUploaderItem;
    onRemove: (id: string) => void;
};

const getMaxSizeBytes = (maxSize: number) => maxSize * 1024 * 1024;

const getLimitErrorText = (invalidImagesCount: number, maxSize: number) => {
    const lastDigit = invalidImagesCount % 10;
    const lastTwoDigits = invalidImagesCount % 100;

    if (invalidImagesCount === 1) {
        return `1 изображение превышает лимит в ${maxSize}мб`;
    }

    const imageWord =
        lastDigit >= 2 && lastDigit <= 4 && !(lastTwoDigits >= 12 && lastTwoDigits <= 14)
            ? "изображения"
            : "изображений";

    return `${invalidImagesCount} ${imageWord} превышают лимит в ${maxSize}мб`;
};

const isLocalItem = (item: TImagesUploaderItem): item is TImagesUploaderLocalItem =>
    item.kind === "local";

const normalizeItems = (items: TImagesUploaderItem[], maxSize: number): TImagesUploaderItem[] =>
    // [...items]
    // .sort((a,b) => a.sortOrder - b.sortOrder)
    items.map((item, index) => ({
        ...item,
        sortOrder: index,
        exceedsMaxSize:
            isLocalItem(item) || typeof item.size === "number"
                ? (item.size ?? 0) > getMaxSizeBytes(maxSize)
                : false,
    }));

const SortableImage: React.FC<TSortableImageProps> = ({ item, onRemove }) => {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
        id: item.id,
    });

    const sortableStyle = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    return (
        <li
            ref={setNodeRef}
            className={clsx(
                styles["images-uploader__item"],
                item.exceedsMaxSize && styles["images-uploader__item--error"],
                isDragging && styles["images-uploader__item--dragging"]
            )}
            style={sortableStyle}
            {...attributes}
            {...listeners}
        >
            <img
                className={styles["images-uploader__preview"]}
                src={item.previewUrl}
                alt={item.name ?? "gallery image"}
                draggable={false}
            />
            <div className={styles["images-uploader__overlay"]}>
                <button
                    className={styles["images-uploader__remove"]}
                    type="button"
                    aria-label={`Удалить ${item.name ?? "изображение"}`}
                    onPointerDown={(event) => event.stopPropagation()}
                    onClick={(event) => {
                        event.stopPropagation();
                        onRemove(item.id);
                    }}
                >
                    <IconClose />
                </button>
            </div>
            <div className={styles["images-uploader__meta"]}>
                <span className={styles["images-uploader__name"]}>
                    {item.name ?? "Изображение"}
                </span>
                {typeof item.size === "number" ? (
                    <span
                        className={clsx(
                            styles["images-uploader__size"],
                            item.exceedsMaxSize && styles["images-uploader__size--error"]
                        )}
                    >
                        {formatFileSize(item.size)}
                    </span>
                ) : null}
            </div>
        </li>
    );
};

export const ImagesUploader: React.FC<TImagesUploaderProps> = ({
    value,
    onChange,
    label = "Изображения",
    buttonText = "Загрузить изображения",
    maxFiles,
    maxSize = 15,
    accept = "image/*",
    className,
    error,
}) => {
    const inputId = useId();
    const inputRef = useRef<HTMLInputElement | null>(null);
    const itemsRef = useRef<TImagesUploaderItem[]>([]);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8,
            },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const orderedItems = useMemo(() => normalizeItems(value, maxSize), [value, maxSize]);
    const invalidImagesCount = orderedItems.filter((item) => item.exceedsMaxSize).length;

    useEffect(() => {
        const nextLocalPreviewUrls = new Set(
            orderedItems.filter(isLocalItem).map((item) => item.previewUrl)
        );

        itemsRef.current.forEach((item) => {
            if (isLocalItem(item) && !nextLocalPreviewUrls.has(item.previewUrl)) {
                URL.revokeObjectURL(item.previewUrl);
            }
        });

        itemsRef.current = orderedItems;
    }, [orderedItems]);

    useEffect(() => {
        return () => {
            itemsRef.current.forEach((item) => {
                if (isLocalItem(item)) {
                    URL.revokeObjectURL(item.previewUrl);
                }
            });
        };
    }, []);

    const handleFilesChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(event.target.files ?? []);

        if (!files.length) {
            return;
        }

        const availableSlots =
            typeof maxFiles === "number" ? Math.max(maxFiles - orderedItems.length, 0) : files.length;
        const acceptedFiles = files.slice(0, availableSlots);

        const nextItems = acceptedFiles.map<TImagesUploaderLocalItem>((file, index) => ({
            id: crypto.randomUUID(),
            kind: "local",
            file,
            previewUrl: URL.createObjectURL(file),
            name: file.name,
            size: file.size,
            type: file.type,
            sortOrder: orderedItems.length + index,
        }));

        if (nextItems.length > 0) {
            onChange(normalizeItems([...orderedItems, ...nextItems], maxSize));
        }

        event.target.value = "";
    };

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;

        if (!over || active.id === over.id) {
            return;
        }

        const oldIndex = orderedItems.findIndex((item) => item.id === active.id);
        const newIndex = orderedItems.findIndex((item) => item.id === over.id);

        if (oldIndex === -1 || newIndex === -1) {
            return;
        }

        onChange(normalizeItems(arrayMove(orderedItems, oldIndex, newIndex), maxSize));
    };

    const handleRemove = (id: string) => {
        const nextItems = orderedItems.filter((item) => item.id !== id);

        onChange(normalizeItems(nextItems, maxSize));
    };

    const hasReachedLimit = typeof maxFiles === "number" && orderedItems.length >= maxFiles;
    const activeError = invalidImagesCount > 0 ? getLimitErrorText(invalidImagesCount, maxSize) : error;

    return (
        <div className={clsx(styles["images-uploader"], className)}>
            <div className={styles["images-uploader__header"]}>
                <label className={styles["images-uploader__label"]} htmlFor={inputId}>
                    {label}
                </label>
                <button
                    className={styles["images-uploader__button"]}
                    type="button"
                    disabled={hasReachedLimit}
                    onClick={() => inputRef.current?.click()}
                >
                    {buttonText}
                </button>
                <input
                    ref={inputRef}
                    className={styles["images-uploader__input"]}
                    id={inputId}
                    type="file"
                    accept={accept}
                    multiple
                    onChange={handleFilesChange}
                />
            </div>

            {orderedItems.length > 0 ? (
                <DndContext
                    id={`${inputId}-dnd`}
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={handleDragEnd}
                >
                    <SortableContext
                        items={orderedItems.map((item) => item.id)}
                        strategy={rectSortingStrategy}
                    >
                        <ul className={styles["images-uploader__grid"]}>
                            {orderedItems.map((item) => (
                                <SortableImage
                                    key={item.id}
                                    item={item}
                                    onRemove={handleRemove}
                                />
                            ))}
                        </ul>
                    </SortableContext>
                </DndContext>
            ) : (
                <div className={styles["images-uploader__empty"]}>
                    <p>Выберите изображения для галереи</p>
                    <p>Максимальный размер изображения {maxSize}мб</p>
                </div>
            )}
            {activeError ? (
                <p className={styles["images-uploader__error"]}>
                    {activeError}
                </p>
            ) : null}
        </div>
    );
};
