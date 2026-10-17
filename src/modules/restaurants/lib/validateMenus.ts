import type { IRestaurantMenuItem } from "../models/restaurant.types";
export const ValidateMenus = (value: IRestaurantMenuItem[]) => {
    if (value.length === 0) {
        return true;
    }
    const hasEmptyFields = value.some((item) => {
        return !item.title.trim() || !item.url.trim();
    });
    if (hasEmptyFields) {
        return 'Заполните пустые поля меню.'
    }
    return true;
};