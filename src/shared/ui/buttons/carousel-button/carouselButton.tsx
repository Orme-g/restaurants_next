import React, { ButtonHTMLAttributes } from "react";
import clsx from "clsx";
import { IconArrowRight } from "@/shared/icons/IconArrowRight";

import styles from './carouselButton.module.scss';

interface ICarouselButtonProps
extends ButtonHTMLAttributes<HTMLButtonElement> {
  direction: 'prev' | 'next';
}

const CarouselButton: React.FC<ICarouselButtonProps> = ({direction, className, ...props}) => {
  return (
    <button 
    className={clsx(
        styles['carousel-button'],
        styles[`carousel-button--${direction}`],
        className
    )}
    {...props}
    >
    <span className={styles['carousel-button__icon']}>
        <IconArrowRight color="#fff"/>
    </span>
</button>
  );
};

export default CarouselButton;