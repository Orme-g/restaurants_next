"use client";
import { useState, type KeyboardEvent } from "react";

// UI
import { Menu } from "@/shared/ui/menu/Menu";
import { IconHamburger } from "@/shared/icons/IconHamburger";
import { IconClose } from "@/shared/icons/IconClose";

// Hooks
import { useGetReviewsCountByStatus } from "@/modules/reviews/api/useReviews";

// Helpers
import { renderMenu } from "@/shared/lib/renderMenu";

import styles from "./AdminMenu.module.scss";

export function AdminMenu() {
    const {data: pendingReviewsCount} = useGetReviewsCountByStatus('PENDING');
    const menuList = [
        { text: 'Отзывы', href: '/admin/reviews', badge: pendingReviewsCount },
        { text: 'Рестораны', href: '/admin/restaurants',  
            inner:  [
                        { text: 'Добавить ресторан', href: '/admin/restaurants/new', },
                    ],
        },
        { text: 'Статьи', href: '/admin/articles', 
            inner:  [
                        { text: 'Новая статья', href: '/admin/articles/new', },
                        { text: 'Черновики', href: '/admin/articles/drafts', badge: 9, },
                    ]
        }
    ]
    const [isOpen, setIsOpen] = useState(false);
    const closeMenu = () => {
        setIsOpen(false);
    };
    const openMenu = () => {
        setIsOpen(true);
    }
    const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
        if (event.key === "Escape") closeMenu();
    };
    return (
        <>
            <button
                type="button"
                className={styles["admin-menu__toggle"]}
                aria-expanded={isOpen}
                aria-controls="admin-menu"
                onClick={openMenu}
                onKeyDown={handleKeyDown}
            >
                <span className={styles["admin-menu__icon"]} aria-hidden="true"><IconHamburger /></span>
                Админ панель
            </button>
            <div 
                id="admin-menu"
                className={`${styles["admin-menu"]}${isOpen ? ` ${styles["admin-menu--open"]}` : ""}`}
                onKeyDown={handleKeyDown}
            >
                <button
                    type="button"
                    className={styles["admin-menu__close"]}
                    aria-label="Закрыть админ панель"
                    onClick={closeMenu}
                >
                <span className={styles["admin-menu__icon"]} aria-hidden="true"><IconClose /></span>
                </button>
                <Menu>
                    {renderMenu(menuList, closeMenu)}
                </Menu>
            </div>
        </>
    );
}
