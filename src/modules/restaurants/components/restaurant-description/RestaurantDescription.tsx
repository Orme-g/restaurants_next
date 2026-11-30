import React from "react";

import { editorJSRenderer } from '@/shared/lib/editorJsRenderer';
import type { TEditorContent } from "@/shared/models/editor.validators";

import styles from './RestaurantDescription.module.scss';

interface IRestaurantDescriptionProps {
    description: TEditorContent;
}

export const RestaurantDescription: React.FC<IRestaurantDescriptionProps> = ({description}) => {
    const html = editorJSRenderer(description);
    return (
        <div className={styles['restaurant-description']}>
            {html}
        </div>
    )
};