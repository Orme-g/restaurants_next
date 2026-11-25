import React from 'react';
import type { ComponentProps } from 'react';
import Link from 'next/link';
import clsx from 'clsx';
import styles from './Button.module.scss';

type ButtonLinkVariant = 'primary' | 'gray' | 'green' | 'red';

type ButtonLinkProps = ComponentProps<typeof Link> & {
    variant?: ButtonLinkVariant;
};

export const ButtonLink: React.FC<ButtonLinkProps> = ({children, className, variant = 'primary', ...props}) => {
return (
    <Link
        className={clsx(
        styles.button,
        styles[`button--${variant}`],
        className
        )}
        {...props}
        >
        <span>{children}</span>
    </Link>
);
};