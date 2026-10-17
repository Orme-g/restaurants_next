import React from 'react';

// UI
import { CustomInput } from '@/shared/ui/custom-input/CustomInput';
import { IconClose } from '@/shared/icons/IconClose';

// Helpers 
import clsx from 'clsx';

// Types
import type { IRestaurantMenuItem } from '../../models/restaurant.types';


import styles from './AddRestaurantMenu.module.scss';

interface IAddRestaurantMenuProps {
    label?: string;
    value: IRestaurantMenuItem[];
    onChange: (value: IRestaurantMenuItem[]) => void;
    error?: string;
}

export const AddRestaurantMenu: React.FC<IAddRestaurantMenuProps> = ({label, value, onChange, error}) => {
    const addRow = () => {
        onChange([...value, {title: '', url: ''}]);
    };
    const deleteRow = (index: number) => {
        onChange(value.filter((_, itemIndex) => itemIndex !== index));
    };
    const updateRow = (
        index: number,
        field: keyof IRestaurantMenuItem,
        nextValue: string,
    ) => {
        onChange(value.map((item, itemIndex) => {
            return itemIndex === index ? {...item, [field]: nextValue} : item;
        }))
    };
    const renderFields = (value: IRestaurantMenuItem[]) => {
        return value.map((item, index) => {
            return (
                <li key={index} className={styles['add-restaurant-menu__item']}>
                    <div className={styles['add-restaurant-menu__inputs-wrapper']}>
                        <CustomInput 
                            className={styles['add-restaurant-menu__input-title']}
                            label='Название меню:'
                            placeholder='Например: Основное меню'
                            name={`menu-${index}`}
                            value={item.title}
                            onChange={(event) => updateRow(index, 'title', event.target.value)}
                        />
                        <CustomInput
                            className={styles['add-restaurant-menu__input-value']}
                            label='Ссылка на меню:'
                            placeholder='Введите постоянную ссылку на меню'
                            name={`link-${index}`}
                            value={item.url}
                            onChange={(event) => updateRow(index, 'url', event.target.value)}
                        />
                    </div>
                    <button 
                        className={styles['add-restaurant-menu__delete-btn']}
                        type='button'
                        onClick={() => deleteRow(index)}
                    >
                        <IconClose/>
                    </button>
                </li>
            )
        })
    };

    return (
        <div className={clsx(
            styles['add-restaurant-menu'],
            error && styles['is-error']
            )}>
            {label && <div className={styles['add-restaurant-menu__label']}>{label}</div>}
            <ul className={styles['add-restaurant-menu__list']}>
                {renderFields(value)}
            </ul>
            {error && <p className={styles['add-restaurant-menu__error']}>{error}</p>}
            <button 
            className={styles['add-restaurant-menu__add-btn']}
            type='button'
            onClick={addRow}
            >
                <IconClose/>
            </button>
        </div>
    )
};
