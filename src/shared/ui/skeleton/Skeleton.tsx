import type { CSSProperties } from "react";
import clsx from 'clsx';
import styles from './Skeleton.module.scss';

interface ISkeletonProps {
    variant: 'text' | 'circle' | 'rect';
    height?: CSSProperties['height'];
    width?: CSSProperties['width'];
    className?: string;
}

export const Skeleton = ({variant, className, height = '100%', width = '100%'}: ISkeletonProps) => {
    return (
        <span 
        className={clsx(
            styles["skeleton"],
            styles[`skeleton--${variant}`],
            className,
        )}
        style={{width, height}}
        ></span>
    )
};