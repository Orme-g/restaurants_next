// Hooks
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/shared/store/auth.store";
import { baseFetch } from "@/core/api/baseFetch";

// Types
import type { AppClientError } from "@/core/error/appClientError";
import type { IFavoriteRestaurantDTO } from "../models/user.types";

export function useGetFavoriteRestaurantsIds() {
    const isAuth = useAuthStore((state) => state.isAuth);
    const userId = useAuthStore((state) => state.userData?.id);
    return useQuery<string[], AppClientError>({
        queryKey: ['favorites', 'ids', userId],
        queryFn: () => baseFetch(`/api/user/favorites/ids`),
        enabled: Boolean(isAuth) && Boolean(userId),
        staleTime: 30 * 60 * 1000,
        gcTime: 60 * 60 * 1000,
        retry: false,
    });
}

export function useAddFavoriteRestaurant() {
    const userId = useAuthStore((state) => state.userData?.id);
    const queryClient = useQueryClient();
    return useMutation<IFavoriteRestaurantDTO, AppClientError, string>({
        mutationFn: (restaurantId) => 
            baseFetch(`/api/user/favorites/${restaurantId}`, {
                method: "PUT",
            }),
        onSuccess: ({restaurantId}) => {
            queryClient.setQueryData<string[]>(
                ['favorites', 'ids', userId],
                (currentIds = []) => {
                    if (currentIds.includes(restaurantId)) {
                        return currentIds
                    }
                    return [...currentIds, restaurantId];
                },
            );
        },
    });
}

export function useRemoveFavoriteRestaurant() {
    const userId = useAuthStore((state) => state.userData?.id);
    const queryClient = useQueryClient();
    return useMutation<IFavoriteRestaurantDTO, AppClientError, string>({
        mutationFn: (restaurantId) => 
            baseFetch(`/api/user/favorites/${restaurantId}`, {
                method: "DELETE",
            }),
        onSuccess: ({restaurantId}) => {
            queryClient.setQueryData<string[]>(
                ['favorites', 'ids', userId],
                (currentIds = []) => {
                    return currentIds.filter((id) => id !== restaurantId);
                }
            );
        }
    }) 
}