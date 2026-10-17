import React, {ComponentProps} from "react";
import clsx from "clsx";

import { IconCheck } from "@/shared/icons/IconCheck";

import styles from './CustomCheckbox.module.scss';

interface ICustomCheckboxProps extends Omit<ComponentProps<"input">, "type"> {
    text?: string;
    error?: string;
}

export const CustomCheckbox: React.FC<ICustomCheckboxProps> = ({text, error, ref, ...props}) => {
    return (
    <label className={clsx(
        styles["custom-checkbox"],
        error && styles["is-error"],
        )}>
        <div className={styles['custom-checkbox__wrapper']}>
            <input 
            ref={ref}
            type="checkbox"
            {...props}
            />
            <span className={styles["custom-checkbox__box"]}>
                <span className={styles["custom-checkbox__icon"]}>
                    <IconCheck />
                </span>
            </span>
            { text && <span className={styles['custom-checkbox__text']}>{text}</span> }
        </div>
        { error && <p className={styles['custom-checkbox__error']}>{error}</p> }
    </label>
    );
};