import React, {useState, useEffect, useRef, useMemo, ComponentProps} from "react";

import clsx from "clsx";


import styles from "./CustomSelect.module.scss";
import { IconCaret } from "@/shared/icons/IconCaret";
import { Checkbox } from "@/shared/ui/checkbox/Checkbox";

interface IOption {
    label: string;
    value: string;
    disabled?: boolean;
}
interface ICustomSelectProps extends ComponentProps<"select"> {
    value?: string | string[];
    onChangeValue?: (value: string | string[]) => void;
    label?: string;
    placeholder?: string;
    error?: string;
    options: IOption[];
    multiselect?: boolean;
    disabled?: boolean;
}

export const CustomSelect: React.FC<ICustomSelectProps> = ({value, onChangeValue, label, placeholder = 'Выберите значение из списка...', options, error, multiselect, disabled, className, ...props}) => {
    const [isOpen, setIsOpen] = useState<boolean>(false);
    const selectedValues = Array.isArray(value) ? value : value ? [value] : [];

    const rootRef = useRef<HTMLDivElement | null>(null);
    const getSelectedOptions = () => {
        const output: IOption[] = [];
        for (const value of selectedValues) {
            const option = options.find((option) => option.value === value);
            if (option) {
                output.push(option);
            }
        }
        return output;
    };
    const selectedOptions = getSelectedOptions();
    const displayValue = useMemo(() => {
        if (selectedOptions.length === 0) {
            return placeholder;
        }
        let dispayString = selectedOptions.map((option) => option.label).join(', ');
        if (dispayString.length > 25) {
            dispayString = dispayString.slice(0, 25) + '...';
        }
        return dispayString;
    }, [selectedOptions, placeholder]);
    useEffect(() => {
        if (!isOpen) {
            return;
        }
        const handleClickOutside = (event: MouseEvent) => {
            if (!rootRef.current) {
                return;
            }
            if (!rootRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen])
    const handleToggle = () => {
        if (disabled) {
            return;
        }
        setIsOpen((state) => !state)
    };
    const updateSelectedValues = (nextValues: string[]) => {
        onChangeValue?.(multiselect ? nextValues : nextValues[0] ?? "");
    };
    const clearSelection = () => {
        updateSelectedValues([]);
    }
    const handleSelectOption = (option: IOption) => {
        if (!multiselect) {
            updateSelectedValues([option.value]);
            setIsOpen(false);
            return;
        }
        const isAlreadySelected = selectedValues.includes(option.value);
        if (isAlreadySelected) {
            updateSelectedValues(selectedValues.filter((value) => value !== option.value));
            return;
        }
        updateSelectedValues([...selectedValues, option.value]);
    };
    const handleNativeChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
        if (!multiselect) {
            onChangeValue?.(event.target.value);
            return;
        }
        const values = Array.from(event.target.selectedOptions).map((option) => option.value);
        onChangeValue?.(values);
    };
    return (
        <div className={clsx(
            styles["custom-select"], 
            isOpen && styles["is-open"],
            error && styles["is-error"], 
            disabled && styles["is-disabled"],
            className)}
            ref={rootRef}
        >
            { label && <label className={styles["custom-select__label"]}>{label}</label> }
            <select 
            className={styles["custom-select__native"]}
            multiple={multiselect}
            value={multiselect ? selectedValues : selectedValues[0] ?? ""}
            tabIndex={-1}
            aria-hidden="true"
            onChange={handleNativeChange}
            {...props}
            >   
            { !multiselect && <option value="">Placeholder</option> }
                {options.map((option) => (
                    <option 
                    key={option.value}
                    value={option.value}
                    disabled={option.disabled}
                    >
                        {option.label}
                    </option>
                    ))}
            </select>
            <div className={styles["custom-select__wrapper"]}>
                <button 
                type="button"
                className={styles["custom-select__button"]}
                onClick={handleToggle}
                disabled={disabled}
                aria-expanded={isOpen}
                >
                    <span className={styles["custom-select__selected-value"]}>
                        {displayValue}
                    </span>
                    <span className={styles["custom-select__icon"]}>
                        <IconCaret/>
                    </span>
                </button>
                <div className={clsx(styles["custom-select__dropdown"])}>
                    <ul className={styles["custom-select__list"]}>
                        { multiselect && 
                        <li className={styles["custom-select__clear-item"]}>
                            <button 
                            className={clsx(
                                styles["custom-select__clear-btn"],
                                selectedValues.length === 0 && styles["is-disabled"],
                                )}
                            type="button"
                            onClick={clearSelection}
                                >Очистить выбор</button> 
                        </li>
                        }
                        {options.map((option) => {
                            const isSelected = selectedValues.includes(option.value);
                            return ( 
                            <li className={clsx(
                                styles["custom-select__item"],
                                option.disabled && styles["is-disabled"],
                                )} 
                                key={option.value}
                                role="option"
                                aria-selected={isSelected}
                                onClick={() => handleSelectOption(option)}
                                >
                                {multiselect && <Checkbox checked={isSelected} />}
                                <span className={styles["custom-select__item-label"]}>{option.label}</span>   
                                </li>
                            )
                        })}
                    </ul>
                </div>
            </div>
            { error && <p className={styles["custom-select__error"]}>{error}</p> }
        </div>
    )
};