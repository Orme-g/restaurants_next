import React from "react";
import clsx from "clsx";

import { IconCheck } from "@/shared/icons/IconCheck";

import styles from "./Checkbox.module.scss";

interface ICheckboxProps {
    checked?: boolean;
    disabled?: boolean;
    className?: string;
}

export const Checkbox: React.FC<ICheckboxProps> = ({checked = false, disabled = false, className}) => {
    return (
        <div className={clsx(
            styles["checkbox"],
            checked && styles["is-checked"],
            disabled && styles["is-disabled"],
            className
        )}>
            <span className={styles["checkbox__icon"]}>
                <IconCheck />
            </span>
        </div>
    );
}