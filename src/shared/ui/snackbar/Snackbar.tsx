"use client";
import { useEffect } from "react";
import clsx from "clsx";
import { useSnackbar } from "@/shared/store/snackbar.store"; 

// UI
import { IconClose } from "@/shared/icons/IconClose";

import styles from './Snackbar.module.scss';

export const Snackbar = () => {
    const { hideSnackbar, displaySnackbar, snackbarData } = useSnackbar();
    useEffect(() => {
        if (!displaySnackbar) {
            return;
        }
        const duration = snackbarData.duration ?? 4000;
        const timer = setTimeout(hideSnackbar, duration);
        return () => clearTimeout(timer);
    }, [displaySnackbar, hideSnackbar, snackbarData])
    return (
        <div className={clsx(
            styles['snackbar'],
            displaySnackbar && styles['is-active'],
            styles[snackbarData.type],
            )}
            onClick={hideSnackbar}
            role="status">
            <button 
            className={styles['snackbar__close']} 
            onClick={hideSnackbar}
            type="button"
            aria-label="Закрыть уведомление"
            >
                <IconClose />
            </button>
            <div className={styles['snackbar__content']}>
                <p className={styles['snackbar__text']}>{snackbarData.text}</p>
            </div>
        </div>
    )
};
