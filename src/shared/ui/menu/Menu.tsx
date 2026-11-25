import type { ReactNode } from 'react';
import clsx from 'clsx';
import styles from './Menu.module.scss';

type MenuProps = {
    children: ReactNode;
    title?: string;
    className?: string;
};

export function Menu({ children, title, className }: MenuProps) {
    return (
        <nav className={clsx(styles['menu'], className)} aria-label={title}>
            { title && <div className={styles['menu__title']}>{title}</div> }
            <div className={styles['menu__content']}>
                <ul className={styles['menu__list']}>{children}</ul>
            </div>
        </nav>
    );
}
