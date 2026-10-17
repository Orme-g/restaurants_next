"use client";

import { useQuery, useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { baseFetch } from "@/core/api/baseFetch";
import { useAuthStore } from "@/shared/store/auth.store";

// Types
import type { IReviewDTO, IReviewsListDTO } from "../models/review.types";
import type { TReviewFormData } from "../models/review.validators";
import type { AppClientError } from "@/core/error/appClientError";
import type { InfiniteData } from "@tanstack/react-query";

export function useMyReview(restaurantId: string) {
    const isAuth = useAuthStore((state) => state.isAuth);
    const userId = useAuthStore((state) => state.userData?.id);
    return useQuery<IReviewDTO | null, AppClientError>({ 
        queryKey: ['reviews', restaurantId, 'mine', userId],
        queryFn: () => baseFetch(`/api/reviews/${restaurantId}/mine`),
        enabled: isAuth === true && Boolean(userId),
        staleTime: 5 * 60 * 1000,
        retry: false,
        });
}

export function useRestaurantReviews(restaurantId: string) {
    return useInfiniteQuery<IReviewsListDTO, AppClientError, InfiniteData<IReviewsListDTO>, string[], string | null>({
        queryKey: ['reviews', restaurantId, 'list'],
        initialPageParam: null,
        queryFn: ({pageParam}) => {
            const query = pageParam ? `?cursor=${pageParam}` : '';
            return baseFetch(`/api/reviews/${restaurantId}${query}`);
        },
        getNextPageParam: (lastPage) => lastPage.nextCursor,
        enabled: Boolean(restaurantId),
        staleTime: 60 * 1000,
    })
}

export function usePostRestaurantReview(restaurantId: string) {
    const userId = useAuthStore((state) => state.userData?.id);
    const queryClient = useQueryClient();
    return useMutation<IReviewDTO, AppClientError, TReviewFormData>({
        mutationFn: (reviewData) => baseFetch(`/api/reviews/${restaurantId}`, {
            method: "POST",
            body: JSON.stringify(reviewData),
        }),
        onSuccess: (review) => {
            queryClient.setQueryData(
                ['reviews', restaurantId, 'mine', userId],
                review,
            );
        },
    })
}

export function useUpdateRestaurantReview(restaurantId: string) {
    const userId = useAuthStore((state) => state.userData?.id);
    const queryClient = useQueryClient();
    return useMutation<IReviewDTO, AppClientError, TReviewFormData>({
        mutationFn: (reviewData) => baseFetch(`/api/reviews/${restaurantId}/mine`, {
            method: "PATCH",
            body: JSON.stringify(reviewData),
        }),
        onSuccess: (updatedReview) => {
            queryClient.setQueryData(
                ['reviews', restaurantId, 'mine', userId],
                updatedReview,
            );
        },
    });
}