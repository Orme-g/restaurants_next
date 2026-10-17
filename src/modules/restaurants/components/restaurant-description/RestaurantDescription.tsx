import React from "react";

import { OutputData } from '@editorjs/editorjs';
import { editorJSRenderer } from '@/shared/lib/editorJsRenderer';

import styles from './RestaurantDescription.module.scss';

interface IRestaurantDescriptionProps {
    description: OutputData;
}

export const RestaurantDescription: React.FC<IRestaurantDescriptionProps> = ({description}) => {
    const html = editorJSRenderer(description);
    return (
        <div className={styles['restaurant-description']}>
            {html}
        </div>
    )
};