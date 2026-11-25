"use client";

import { useQuery, useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { baseFetch } from "@/core/api/baseFetch";
import { useAuthStore } from "@/shared/store/auth.store";

// Types
import type { IMyReviewDTO, IReviewsListDTO, IModerationReviewListDTO, IModeratedReviewDTO } from "../models/review.types";
import type { TReviewFormData, TReviewModerationData } from "../models/review.validators";
import type { AppClientError } from "@/core/error/appClientError";
import type { InfiniteData } from "@tanstack/react-query";
import type { ReviewStatus } from "@/generated/prisma";

export function useMyReview(restaurantId: string) {
    const isAuth = useAuthStore((state) => state.isAuth);
    const userId = useAuthStore((state) => state.userData?.id);
    return useQuery<IMyReviewDTO | null, AppClientError>({ 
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
            const query = pageParam ? `?cursor=${encodeURIComponent(pageParam)}` : '';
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
    return useMutation<IMyReviewDTO, AppClientError, TReviewFormData>({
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
    return useMutation<IMyReviewDTO, AppClientError, TReviewFormData>({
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

// Admin hooks

export function useGetReviewsCountByStatus(status: ReviewStatus) {
    const userId = useAuthStore((state) => state.userData?.id);
    const role = useAuthStore((state) => state.userData?.role);
    return useQuery<number, AppClientError>({
        queryKey: ['reviews', 'count', status, userId ?? ''],
        queryFn: () => baseFetch(`/api/admin/reviews/count?status=${status}`),
        enabled: role === 'ADMIN' && Boolean(userId),
    });
};

export function useGetPendingReviews() {
    const userId = useAuthStore((state) => state.userData?.id);
    const role = useAuthStore((state) => state.userData?.role);
    return useInfiniteQuery<IModerationReviewListDTO, AppClientError, InfiniteData<IModerationReviewListDTO>, string[], string | null>({
        queryKey: ['reviews', 'moderation', 'pending', userId ?? ''],
        initialPageParam: null,
        queryFn: ({ pageParam }) => {
            const query = pageParam ? `?cursor=${encodeURIComponent(pageParam)}` : '';
            return baseFetch(`/api/admin/reviews${query}`);
        },
        getNextPageParam: (lastPage) => lastPage.nextCursor,
        enabled: role === 'ADMIN' && Boolean(userId),
        staleTime: 0,
        retry: false,
    });
}

export function useModerateReview(reviewId: string) {
    const userId = useAuthStore((state) => state.userData?.id);
    const queryClient = useQueryClient();
    return useMutation<IModeratedReviewDTO, AppClientError, TReviewModerationData>({
        mutationFn: (moderationData) => baseFetch(`/api/admin/reviews/${reviewId}`, {
            method: 'PATCH',
            body: JSON.stringify(moderationData),
        }),
        onSuccess: async (result) => {
            await queryClient.cancelQueries({
                queryKey: ['reviews', 'moderation', 'pending', userId ?? ''],
                exact: true,
            });
            await queryClient.cancelQueries({
                queryKey: ['reviews', 'count'],
            });
            queryClient.setQueryData<InfiniteData<IModerationReviewListDTO>>(
                ['reviews', 'moderation', 'pending', userId ?? ''],
                (oldData) => {
                    if (!oldData) {
                        return oldData;
                    }
                    return {
                        ...oldData, 
                        pages: oldData.pages.map((page) => ({
                            ...page,
                            reviews: page.reviews.filter((item) => item.id !== result.id),
                        })),
                    };
                },
            );
            queryClient.setQueryData<number>(
                ['reviews', 'count', 'PENDING', userId ?? ''],
                (count) => count === undefined ? undefined : Math.max(0, count - 1),
            );
            queryClient.setQueryData<number>(
                ['reviews', 'count', result.status, userId ?? ''],
                (count) => count === undefined ? undefined : count + 1,
            );
            await queryClient.invalidateQueries({
                queryKey: ['reviews', result.restaurantId],
            });
        },
        onError: async (error) => {
            if (error.data.code === 'DATA_STALE') {
                await queryClient.invalidateQueries({
                    queryKey: ['reviews', 'moderation', 'pending', userId ?? ''],
                });
                await queryClient.invalidateQueries({
                    queryKey: ['reviews', 'count', 'PENDING', userId ?? ''],
                });
            }
        },
    });
}