'use client';
import React from 'react';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';
import styles from './MenuItem.module.scss';

// Types 
import type { MouseEventHandler, ReactNode } from 'react';

type MenuItemProps = {
    text: string;
    href: string;
    icon?: ReactNode;
    badge?: number;
    children?: ReactNode;
    onClick?: MouseEventHandler<HTMLAnchorElement>;
};

export const MenuItem: React.FC<MenuItemProps> = ({ text, href, icon, badge, children, onClick }) => {
    const pathname = usePathname();
    const isActive = pathname === href;

    return (
        <li className={styles['menu-item']}>
            <Link
                href={href}
                title={text}
                onClick={onClick}
                aria-current={isActive ? 'page' : undefined}
                className={clsx(
                    styles['menu-item__link'],
                    isActive && styles['menu-item__link--active'],
                )}
            >
                {icon ? (
                    <span className={styles['menu-item__icon']} aria-hidden="true">
                        {icon}
                    </span>
                ) : null}
                <span className={styles['menu-item__text']}>{text}</span>
                {badge !== undefined && (
                    <span className={styles['menu-item__badge']}>{badge}</span>
                )}
            </Link>
            {children ? (
                <ul className={styles['menu-item__children']}>{children}</ul>
            ) : null}
        </li>
    );
}
