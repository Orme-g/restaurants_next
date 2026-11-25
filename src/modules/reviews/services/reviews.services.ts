import 'server-only';

import * as reviewsRepo from '../repositories/reviews.repo';
import * as restaurantRepo from '@/modules/restaurants/repositories/restaurant.repo';

import { buildImageUrl } from '@/shared/lib/buildImageUrl';
import { prisma } from '@/core/db/prisma';

import { Prisma, ReviewStatus } from '@/generated/prisma';
import type { IReviewDTO, IUpdateUserReviewServiceResult, IMyReviewDTO, IReviewsListDTO, IModerationReviewListDTO, IModeratedReviewDTO } from '../models/review.types';
import type { TReviewFormData, TReviewCursor } from '../models/review.validators';

export async function getUserReviewForRestaurant(userId: string, restaurantId: string): Promise<IMyReviewDTO | null> {
    const userReview = await reviewsRepo.findUserReviewForRestaurant(userId, restaurantId);
    if (!userReview) {
        return null;
    }
    if (!userReview.author) {
        throw new Error("Автор отзыва не найден");
    }
    const avatarBucket = userReview.author.avatar?.bucket;
    const avatarKey = userReview.author.avatar?.key;
    const avatar = avatarBucket && avatarKey ? buildImageUrl(avatarBucket, avatarKey) : '/images/avatar.svg';
    const authorData = {
        username: userReview.author.username,
        avatar,
        reviewsCount: userReview.author._count.reviews,
        isDeleted: false,
    };
    const preparedData = {
        ...userReview,
        author: authorData,
    };
    return preparedData;
}

export async function getRestaurantReviews(restaurantId: string, cursor?: TReviewCursor): Promise<IReviewsListDTO> {
    const reviews = await reviewsRepo.findRestaurantReviews(restaurantId, cursor);
    const hasNextPage = reviews.length > 12;
    const reviewsToDisplay = reviews.slice(0, 12);
    const lastReview = reviewsToDisplay[reviewsToDisplay.length - 1];
    const nextCursor = hasNextPage ? JSON.stringify({
        id: lastReview.id,
        updatedAt: lastReview.updatedAt.toISOString(),
    }) : null;
    const preparedReviews: IReviewDTO[] = reviewsToDisplay.map((review) => {
        const avatarBucket = review.author?.avatar?.bucket;
        const avatarKey = review.author?.avatar?.key;
        const avatar = avatarBucket && avatarKey ? buildImageUrl(avatarBucket, avatarKey) : '/images/avatar.svg';
        const authorData = {
            username: review.author?.username ?? 'Пользователь удалён',
            avatar,
            reviewsCount: review.author?._count.reviews ?? 0,
            isDeleted: review.author === null,
        }
        return {
            ...review,
            author: authorData,
        }
    })
    return {
        reviews: preparedReviews,
        nextCursor,
    };
}

export async function postNewRestaurantReview(userId: string, restaurantId: string, data: TReviewFormData): Promise<IMyReviewDTO> {
    const existingReview = await getUserReviewForRestaurant(userId, restaurantId);
    if (existingReview) {
        throw new Error('Вы уже оставляли отзыв к ресторану.', {cause: 'REVIEW_EXISTS'});
    }
    const createdReview = await reviewsRepo.createReview({
        ...data,
        restaurantId,
        authorId: userId,
    });
    if (!createdReview.author) {
        throw new Error ("Автор созданного отзыва не найден");
    }
    const avatarBucket = createdReview.author?.avatar?.bucket;
    const avatarKey = createdReview.author?.avatar?.key;
    const avatar = avatarBucket && avatarKey ? buildImageUrl(avatarBucket, avatarKey) : '/images/avatar.svg';
    const authorData = {
        username: createdReview.author.username,
        avatar,
        reviewsCount: createdReview.author._count.reviews,
        isDeleted: false,
    };
    const preparedData = {
        ...createdReview,
        author: authorData,
    };
    return preparedData;
}

export async function updateUserReview(authorId: string, restaurantId: string, data: TReviewFormData): Promise<IUpdateUserReviewServiceResult> {
    const {review: updatedReview, restaurantSlug} = await prisma.$transaction( async (tx) => {
        const currentState = await reviewsRepo.getUserReviewBaseData(authorId, restaurantId, tx);
        const review = await reviewsRepo.updateUserReview(tx, authorId, restaurantId, data);
        let restaurantSlug: string | null = null;
        if (currentState.status === 'PUBLISHED') {
            const ratingStats = await reviewsRepo.getRatingFromReviews(tx, restaurantId);
            const updatedRestaurant = await restaurantRepo.updateRestaurantRating(tx, restaurantId, ratingStats._avg.rating ?? 0, ratingStats._count._all);
            restaurantSlug = updatedRestaurant.slug;
        }
        return {
            review, 
            restaurantSlug,
        };
    }, {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
    })
    
   if (!updatedReview.author) {
        throw new Error ("Автор отзыва не найден");
   }
    const avatarBucket = updatedReview.author?.avatar?.bucket;
    const avatarKey = updatedReview.author?.avatar?.key;
    const avatar = avatarBucket && avatarKey ? buildImageUrl(avatarBucket, avatarKey) : '/images/avatar.svg';
    const preparedData = {
        review: {
        ...updatedReview,
        author: {
            username: updatedReview.author.username,
            avatar,
            reviewsCount: updatedReview.author._count.reviews,
            isDeleted: false,
        }},
        restaurantSlug,
    };
    return preparedData;
}

export async function getPendingReviews(cursor?: TReviewCursor): Promise<IModerationReviewListDTO> {
    const reviews = await reviewsRepo.findPendingReviews(cursor);
    const hasNextPage = reviews.length > 20;
    const reviewsToDisplay = reviews.slice(0, 20);
    const lastReview = reviewsToDisplay[reviewsToDisplay.length - 1];
    const nextCursor = hasNextPage ? JSON.stringify({
        id: lastReview.id,
        updatedAt: lastReview.updatedAt,
    }) : null;
    return {
        reviews: reviewsToDisplay,
        nextCursor,
    }
};

export async function moderateReview(
    reviewId: string,
    status: 'PUBLISHED' | 'REJECTED',
    moderationComment: string | null,
    expectedUpdatedAt: Date,
): Promise<IModeratedReviewDTO> {
    return prisma.$transaction(async (tx) => {
        const review = await reviewsRepo.updateReviewStatus(tx, reviewId, status, moderationComment, expectedUpdatedAt);
        let restaurantSlug: string | null = null;
        if (review.status === 'PUBLISHED') {
            const ratingStats = await reviewsRepo.getRatingFromReviews(tx, review.restaurantId);
            const updatedRestaurant = await restaurantRepo.updateRestaurantRating(tx, review.restaurantId, ratingStats._avg.rating ?? 0, ratingStats._count._all);
            restaurantSlug = updatedRestaurant.slug;
        }
        return {
            id: review.id,
            restaurantId: review.restaurantId,
            status,
            restaurantSlug,
        };
    }, {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
    });
};

export async function getReviewsNumberByStatus(status: ReviewStatus): Promise<number> {
    return await reviewsRepo.countReviewsByStatus(status);
}
