"use client";

import React, { useState } from "react";
import clsx from "clsx";
import { IconCaret } from "@/shared/icons/IconCaret";

import styles from "./CustomSelectWithSearch.module.scss";

export interface ISelectWithSearchOption {
    label: string;
    value: string;
    disabled?: boolean;
}

interface ICustomSelectWithSearchProps {
    options: ISelectWithSearchOption[];
    value: string;
    onChangeValue: (value: string) => void;
    id?: string;
    name?: string;
    label?: string;
    placeholder?: string;
    disabled?: boolean;
    error?: string;
    className?: string;
}

export const CustomSelectWithSearch: React.FC<ICustomSelectWithSearchProps> = ({ options, value, onChangeValue, id, name, label, placeholder = 'Начните вводить название...', disabled = false, error, className }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState('');
    const selectedOption = options.find((option) => option.value === value);
    const query = search.trim().toLowerCase();
    const filteredOptions = options.filter((option) => option.label.toLowerCase().includes(query));
    const visibleOptions = filteredOptions.slice(0, 20);

    const closeDropdown = () => {
        setIsOpen(false);
        setSearch('');
    };

    const handleBlur = (event: React.FocusEvent<HTMLDivElement>) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
            closeDropdown();
        }
    };

    const handleKeydown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (event.key === 'Escape') {
            event.preventDefault();
            closeDropdown();
        }
    };

    const handleSelect = (option: ISelectWithSearchOption) => {
        onChangeValue(option.value);
        closeDropdown();
    };

    const handleInput = (event: React.ChangeEvent<HTMLInputElement>) => {
        setSearch(event.target.value);
        setIsOpen(true);
        if (value) {
            onChangeValue('');
        }
    };

    return (
        <div
            className={clsx(
                styles['custom-select-with-search'],
                disabled && styles['custom-select-with-search--disabled'],
                isOpen && styles['is-open'],
                className,
            )}
            onBlur={handleBlur}
            onKeyDown={handleKeydown}
        >
            {label && <label className={styles['custom-select-with-search__label']} htmlFor={id ?? name} >{label}</label>}
            {name && <input type="hidden" name={name} value={value} disabled={disabled} />}
            <div className={styles['custom-select-with-search__wrapper']}>
                <input
                    className={clsx(styles['custom-select-with-search__input'], error && styles['custom-select-with-search__input--error'])}
                    type="text"
                    id={id ?? name}
                    autoComplete="off"
                    disabled={disabled}
                    placeholder={placeholder}
                    value={selectedOption?.label ?? search}
                    onFocus={() => setIsOpen(true)}
                    onClick={() => setIsOpen(true)}
                    onChange={handleInput}
                />
                <span
                    className={styles['custom-select-with-search__icon']}
                    aria-hidden="true"
                >
                    <IconCaret />
                </span>
                {isOpen && !disabled && (
                    <div className={styles['custom-select-with-search__dropdown']}>
                        <ul
                            className={styles['custom-select-with-search__list']}
                            role="listbox"
                            aria-label={label ?? placeholder}
                        >
                            {visibleOptions.map((option) => (
                                <li key={option.value} role="presentation">
                                    <button
                                        className={clsx(styles['custom-select-with-search__option'], option.value === value && styles['custom-select-with-search__option--selected'])}
                                        type="button"
                                        role="option"
                                        aria-selected={option.value === value}
                                        disabled={option.disabled}
                                        onMouseDown={(event) => event.preventDefault()}
                                        onClick={() => handleSelect(option)}
                                    >
                                        {option.label}
                                    </button>
                                </li>
                            ))}
                        </ul>
                        {filteredOptions.length === 0 && <p className={styles['custom-select-with-search__notice']} role="status">Ничего не найдено</p>}
                        {filteredOptions.length > 20 && <p className={styles['custom-select-with-search__notice']}>Показаны первые 20 из {filteredOptions.length}. Уточните поиск.</p>}
                    </div>
                )}
            </div>
            {error && <p className={styles['custom-select-with-search__error']}>{error}</p>}
        </div>
    );
};
