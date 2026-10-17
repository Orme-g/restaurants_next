"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import clsx from "clsx";

// Hooks
import { useLogout } from "@/modules/auth/api/useAuth";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/shared/store/auth.store";
import { useRouter } from "next/navigation";
import { useSnackbar } from "@/shared/store/snackbar.store";

// UI
import { IconUser } from "@/shared/icons/IconUser";
import { IconExit } from "@/shared/icons/IconExit";
import { IconShield } from "@/shared/icons/IconShield";
import { Spinner } from "@/shared/ui/spinner/Spinner";

import styles from "./UserMenu.module.scss";


const UserMenu = () => {
    const [isOpen, setIsOpen] = useState<boolean>(false)
    const ref = useRef<HTMLDivElement>(null);
    const router = useRouter();
    const callSnackbar = useSnackbar((state) => state.callSnackbar);
    const { mutateAsync: logout } = useLogout();
    const pathname = usePathname();
    const isAuth = useAuthStore((state) => state.isAuth);
    const userData = useAuthStore((state) => state.userData);
    const toggleMenu = () => {
        setIsOpen((state) => !state);
    };
    const handleLogout = () => {
        logout()
        .then(() => {
            router.replace('/');
            router.refresh();
            closeMenu();
        })
        .catch(() => {
            callSnackbar({text: 'Ошибка при выходе из аккаунта', type: 'error'});
        })
    };
    const closeMenu = () => {
        setIsOpen(false);
    };
    useEffect(() => {
        if (!isOpen) {
            return;
        }
        const handlePointerDown = (event: PointerEvent) => {
            const target = event.target;
            if (!ref.current) {
                return;
            }
            if (!ref.current.contains(target as Node)) {
                closeMenu();
            }
        };
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                closeMenu();
            }
        };
        document.addEventListener('pointerdown', handlePointerDown);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('pointerdown', handlePointerDown);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen])
    if (isAuth === null) {
        return <div className={styles["user-menu__spinner"]}><Spinner/></div>;
    }
    if (!userData || !isAuth) {
        return <Link className={styles["user-menu__login-link"]} href={`/login?redirect=${pathname}`}>Войти</Link>;
    }
    const { name, role } = userData;
    const isAdmin = role === 'ADMIN';

    return (
        <>
            <div className={styles['user-menu']} ref={ref}>
                <button 
                type="button"
                aria-expanded={isOpen}
                aria-haspopup="true"
                aria-label="Открыть пользовательское меню"
                className={styles['user-menu__avatar-btn']}
                onClick={toggleMenu}
                >
                    <img src="/images/avatar.svg" alt="avatar" />
                </button>
                <div className={clsx(
                    styles["user-menu__dropdown"],
                    isOpen && styles["is-open"]
                )}
                >
                    <div className={styles["user-menu__header"]}>
                        <div className={styles["user-menu__name"]}>{name}</div>
                    </div>
                    <ul className={styles["user-menu__list"]}>
                        <li className={styles["user-menu__item"]}>
                            <Link href={`/profile`} className={styles["user-menu__action"]} onClick={closeMenu}>
                                <span className={styles["user-menu__item-icon"]}>
                                    <IconUser />
                                </span>
                                <span className={styles["user-menu__item-text"]}>Профиль</span>
                            </Link>
                        </li>
                        {
                            isAdmin ? 
                                <li className={styles["user-menu__item"]}>
                                    <Link href={`/admin`} className={styles["user-menu__action"]} onClick={closeMenu}>
                                        <span className={styles["user-menu__item-icon"]}>
                                            <IconShield />
                                        </span>
                                        <span className={styles["user-menu__item-text"]}>Админ панель</span>
                                    </Link> 
                                </li>
                                : 
                                null
                        }
                        <li className={styles["user-menu__item"]}>
                            <button type="button" className={styles["user-menu__action"]} onClick={handleLogout} >
                                <span className={styles["user-menu__item-icon"]}>
                                    <IconExit />
                                </span>
                                <span className={styles["user-menu__item-text"]}>Выйти</span>
                            </button>
                        </li>
                    </ul>
                </div>
            </div>
        </>
    );
};
export default UserMenu;
