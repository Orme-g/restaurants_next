"use client";
import React, { useState, useRef} from "react";

// Components
import Link from "next/link";

// Hooks
import { useSearchRestaurants } from "../../api/useRestaurants";
import { useDebounce } from "@/shared/hooks/useDebounce";
import clsx from "clsx";

// UI
import { CustomInput } from "@/shared/ui/custom-input/CustomInput";
import { IconArrowRight } from "@/shared/icons/IconArrowRight";

import styles from "./RestaurantSearchBar.module.scss";

export const RestaurantSearchBar = () => {
    const [value, setValue] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    const debouncedValue = useDebounce(value, 1000);
    const { 
        data: restaurantsList, 
        isFetching, 
        isError, 
        isFetchNextPageError, 
        hasNextPage, 
        fetchNextPage, 
        isPlaceholderData,
        refetch 
    } = useSearchRestaurants(debouncedValue);
    const restaurants = restaurantsList?.pages.flatMap((page) => page.restaurants);
    const isDebouncing = value.trim() !== debouncedValue.trim();
    const listRef = useRef<HTMLUListElement>(null);

    function handleFocus() {
        setIsOpen(true);
    }

    function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
            setValue(event.target.value);
            setIsOpen(true);
            listRef.current?.scrollTo(0 ,0);
    }

    function handleBlur(event: React.FocusEvent<HTMLDivElement>) {
        if (!event.currentTarget.contains(event.relatedTarget)) {
            setIsOpen(false);
        }
    }

    function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
        if (event.key === 'Escape') {
            setIsOpen(false);
        }
    }

    function handleScroll(event: React.UIEvent<HTMLUListElement>) {
        const {scrollTop, scrollHeight, clientHeight} = event.currentTarget;
        const nearBottom = scrollHeight - scrollTop - clientHeight < 80;
        if (nearBottom && hasNextPage && !isFetching && !isError && !isPlaceholderData && !isDebouncing) {
            fetchNextPage({cancelRefetch: false});
        }
    }

    function handleRetry() {
        if (isFetchNextPageError) {
            fetchNextPage();
        } else {
            refetch();
        }
    }

    return (
        <div
            className={styles['restaurant-search-bar']}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
        >
            <CustomInput
                className={styles['restaurant-search-bar__input']}
                name="restaurant-search"
                variant="white"
                placeholder="Найти ресторан..."
                aria-label="Поиск ресторана по названию"
                autoComplete="off"
                maxLength={50}
                onFocus={handleFocus}
                onClick={handleFocus}
                onChange={handleChange}
            />
            <ul 
            ref={listRef}
            className={clsx(
                styles['restaurant-search-bar__list'],
                isOpen && value.trim().length >= 2 && styles['is-open'],
            )} 
            aria-label="Найденные рестораны" 
            tabIndex={-1} 
            onScroll={handleScroll}
            >

                {
                    !isDebouncing && !isFetching && !isPlaceholderData && !isError && restaurants?.length === 0 && (
                        <li className={styles['restaurant-search-bar__item']}>
                            <span className={styles['restaurant-search-bar__text']}>
                                Поиск не дал результатов...
                            </span>
                        </li>
                    )
                }

                {
                    restaurants && restaurants.map(({ id, name, slug, address }) => (
                        <li key={id} className={styles['restaurant-search-bar__item']}>
                            <Link
                                href={`/restaurants/${slug}`}
                                className={styles['restaurant-search-bar__link']}
                            >
                                <p className={styles['restaurant-search-bar__name']}>
                                    <span>{name}</span>, {address}
                                </p>
                                <span className={styles['restaurant-search-bar__arrow']} aria-hidden="true">
                                    <IconArrowRight color="currentColor" />
                                </span>
                            </Link>
                        </li>
                    ))
                }
                {
                    (isFetching || isDebouncing) && (
                        <li className={styles['restaurant-search-bar__item']}>
                            <span className={styles['restaurant-search-bar__text']}>
                                Поиск...
                            </span>
                        </li>
                    )
                }
                {
                    isError && (
                        <li className={styles['restaurant-search-bar__item']} onClick={handleRetry}>
                            <span className={styles['restaurant-search-bar__text']}>
                                Ошибка загрузки. Попробовать снова. 
                            </span>
                        </li>
                    )
                }
            </ul>
        </div>
    );
};
