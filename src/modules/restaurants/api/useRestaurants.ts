import { useQuery, useMutation, useInfiniteQuery } from "@tanstack/react-query";
import { baseFetch } from "@/core/api/baseFetch";
import { useAuthStore } from "@/shared/store/auth.store";

// Types
import type { IRestaurantsListItem, ICreateRestaurantResponseDTO, IUpdateRestaurantResponseDTO, IRestaurantSearchResultDTO } from "../models/restaurant.dto";
import type { AppClientError } from "@/core/error/appClientError";
import type { InfiniteData } from "@tanstack/react-query";

export function useGetRestaurantsList() {
    const role = useAuthStore((state) => state.userData?.role);
    const userId = useAuthStore((state) => state.userData?.id);
    return useQuery<IRestaurantsListItem[], AppClientError>({
        queryKey: ['restaurants', 'list', userId ?? ''],
        queryFn: () => baseFetch(`api/admin/restaurants/`),
        enabled: Boolean(userId) && role === 'ADMIN',
        staleTime: 1000 * 60 * 10,
    });
};

export function useCreateRestaurant() {
    return useMutation<ICreateRestaurantResponseDTO, AppClientError, FormData>({
        mutationFn: (formData) => baseFetch(`/api/admin/restaurants`, {
            method: 'POST',
            body: formData,
        }),
    });
}

export function useUpdateRestaurant(restaurantId: string) {
    return useMutation<IUpdateRestaurantResponseDTO, AppClientError, FormData>({
        mutationFn: (formData) => baseFetch(`/api/admin/restaurants/${restaurantId}`, {
            method: 'PATCH',
            body: formData,
        }),
    });
}

export function useSearchRestaurants(query: string) {
    const search = query.trim();
    return useInfiniteQuery<IRestaurantSearchResultDTO, AppClientError, InfiniteData<IRestaurantSearchResultDTO>, string[], string | null>({
        initialPageParam: null,
        queryKey: ['restaurants', 'search', search],
        queryFn: ({pageParam, signal}) => {
            const params = new URLSearchParams({
                query: search,
            });
            if (pageParam) {
                params.set('cursor', pageParam);
            }
            return baseFetch(`/api/restaurants/search?${params}`, {
                signal,
            });
        },
        getNextPageParam: (lastPage) => lastPage.nextCursor,
        placeholderData: (previousData) => previousData,
        enabled: search.length >= 2 && search.length <= 50,
        staleTime: 0,
        gcTime: 0,
        refetchOnWindowFocus: false,
        retry: false,
    });
}