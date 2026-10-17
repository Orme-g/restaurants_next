interface IUpdateRestaurantResponse {
    message: string,
    status: 'success' | 'error';
}

export const updateRestaurant = async (formData: FormData, id: string): Promise<IUpdateRestaurantResponse> => {
    const response = await fetch(`/api/admin/restaurants/${id}`, {
        method: 'PATCH',
        body: formData,
    });
    const data = await response.json().catch(() => null);
    if (!response.ok) {
        return {message: data?.message ?? 'Не удалось обновить ресторан', status: 'error'};
    };
    return data;
};