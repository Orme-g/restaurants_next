export interface ICreateRestaurantResponse {
    message: string;
    status: 'success' | 'error';

};
export const createRestaurant = async (formData: FormData): Promise<ICreateRestaurantResponse> => {
    const response = await fetch("/api/admin/restaurants", {
        method: "POST",
        body: formData,
    });
    const data = await response.json().catch(() => null);
    if (!response.ok) {
        return {message: data?.message ?? 'Не удалось создать ресторан', status: 'error'};
    }
    return data;
};