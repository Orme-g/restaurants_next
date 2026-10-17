import type { IRestaurantScheduleItem } from "../models/restaurant.types";
export const validateWorkingHours = (value: IRestaurantScheduleItem[]) => {
    if (value.length === 0) {
        return true;
    }
    const hasEmptyField = value.some((item) => {
        return !item.days.trim() || !item.from || !item.to;
    })
    if (hasEmptyField) {
        return "Заполните пустые поля расписания.";
    }
    return true;
};