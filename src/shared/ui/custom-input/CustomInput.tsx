import React, { ComponentProps } from "react";
import clsx from "clsx";

import styles from './CustomInput.module.scss';
interface ICustomInputProps extends ComponentProps<'input'> {
    label?: string;
    name: string;
    id?: string;
    error?: string;
}

export const CustomInput: React.FC<ICustomInputProps> = ({label, id, error, className, type = 'text', ref, ...props}) => {
    return (
        <div className={clsx(
            styles["custom-input"],
            error && styles["is-error"],
            className,
            )}>
            { label && <label className={styles["custom-input__label"]} htmlFor={id ?? props.name}>{label}</label> }
            <div className={styles["custom-input__wrapper"]}>
                <input 
                    ref={ref}
                    className={styles["custom-input__input"]} 
                    id={id ?? props.name} 
                    type={type}
                    step='any'
                    {...props}
                    />
            </div>
            { error ? <p className={styles["custom-input__error"]}>{error}</p> : null }
        </div>
    )
};
