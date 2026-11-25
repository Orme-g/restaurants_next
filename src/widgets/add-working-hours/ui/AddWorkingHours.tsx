'use client';
import React from 'react';
import { CustomInput } from '@/shared/ui/custom-input/CustomInput';
import { IconClose } from '@/shared/icons/IconClose';
import clsx from 'clsx';

import type { IRestaurantScheduleItem } from '@/modules/restaurants/models/restaurant.types';
import styles from './AddWorkingHours.module.scss';


interface IAddWorkingHours {
    label?: string;
    value: IRestaurantScheduleItem[];
    onChange: (value: IRestaurantScheduleItem[]) => void;
    error?: string;
}

export const AddWorkingHours: React.FC<IAddWorkingHours> = ({label, value, onChange, error}) => {
    const addRow = () => {
        onChange([...value, {days: '', from: '', to: ''}])
    };
    const deleteRow = (index: number) => {
        onChange(value.filter((_, itemIndex) => itemIndex !== index));
    };
    const updateRow = (
        index: number, 
        field: keyof IRestaurantScheduleItem, 
        nextValue: string
    ) => {
        onChange(value.map((item, itemIndex) => {
            return itemIndex === index ? {...item, [field]: nextValue} : item;
        })
        )
    };
    const renderFields = (values: IRestaurantScheduleItem[]) => {
        return (
            values.map((item, index) => {
            return (
                <li key={index}  className={styles['add-working-hours__item']}>
                    <div className={styles['add-working-hours__inputs']}>
                        <CustomInput
                        name={`days-${index}`}
                        label='Дни:'
                        placeholder='ПН-ПТ'
                        value={item.days}
                        className={styles['add-working-hours__input-days']}
                        onChange={(event) => updateRow(index, 'days', event.target.value)}
                        />
                        <CustomInput
                        name={`from-${index}`}
                        label='С:'
                        value={item.from}
                        className={styles['add-working-hours__input-from']}
                        onChange={(event) => updateRow(index, 'from', event.target.value)}
                        type='time'
                        step={60}
                        />
                        <CustomInput
                        name={`to-${index}`}
                        label='До:'
                        value={item.to}
                        className={styles['add-working-hours__input-to']}
                        onChange={(event) => updateRow(index, 'to', event.target.value)}
                        type='time'
                        step={60}
                        />
                    </div>
                    <button 
                    className={styles['add-working-hours__delete-btn']} 
                    type='button' 
                    onClick={() => deleteRow(index)}
                    >
                        <IconClose/>
                    </button>
                </li>
            )
        })
        )
    }
    return (
        <div className={clsx(
            styles['add-working-hours'],
            error && styles['is-error']
            )}>
            {label && <div className={styles['add-working-hours__label']}>{label}</div>}
            <ul className={styles['add-working-hours__list']}>
                {renderFields(value)}
            </ul>
            {error && 
                <p className={styles['add-working-hours__error']}>{error}</p>
            }
            <button 
            className={styles['add-working-hours__add-btn']} 
            type='button' 
            onClick={addRow}>
                <IconClose/>
            </button>
        </div>
    )
};
