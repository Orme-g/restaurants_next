import React, { ComponentProps } from "react";
import clsx from "clsx";

import styles from './CustomTextarea.module.scss';

interface ICustomTextareaProps extends ComponentProps<'textarea'> {
    label?: string;
    error?: string;
    id?: string;
    name: string;
};

export const CustomTextarea: React.FC<ICustomTextareaProps> = ({label, error, className, id, ref, ...props}) => {
    const handleInput = (event: React.InputEvent<HTMLTextAreaElement>) => {
        const textarea = event.currentTarget;
        textarea.style.height = 'auto';
        const nextHeight = Math.min(textarea.scrollHeight, 220);
        textarea.style.height = `${nextHeight}px`;
        props.onInput?.(event);
    };
    return (
        <div className={clsx(
            styles['custom-textarea'], 
            error && styles['is-error'],
            className)}>
            { label && <label className={styles["custom-textarea__label"]} htmlFor={id ?? props.name}>{label}</label> }
            <textarea 
                className={styles["custom-textarea__textarea"]}
                ref={ref}
                id={id ?? props.name}
                onInput={handleInput}
                {...props}
            />
            { error ? <p className={styles["custom-textarea__error"]}>{error}</p> : null }
        </div>
    )
};