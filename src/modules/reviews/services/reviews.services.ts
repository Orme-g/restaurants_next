import 'server-only';

import * as reviewsRepo from '../repositories/reviews.repo';

import { buildImageUrl } from '@/shared/lib/buildImageUrl';

import type { IReviewDTO, IReviewsListDTO } from '../models/review.types';
import type { TReviewFormData } from '../models/review.validators';

export async function getUserReviewForRestaurant(userId: string, restaurantId: string): Promise<IReviewDTO | null> {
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

export async function getRestaurantReviews(restaurantId: string, cursor?: string): Promise<IReviewsListDTO> {
    const reviews = await reviewsRepo.findRestaurantReviews(restaurantId, cursor);
    const hasNextPage = reviews.length > 12;
    const reviewsToDisplay = reviews.slice(0, 12);
    const nextCursor = hasNextPage ? reviewsToDisplay[reviewsToDisplay.length - 1].id : null;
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

export async function postNewRestaurantReview(userId: string, restaurantId: string, data: TReviewFormData): Promise<IReviewDTO> {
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

export async function updateUserReview(authorId: string, restaurantId: string, data: TReviewFormData): Promise<IReviewDTO> {
   const updatedReview = await reviewsRepo.updateUserReview(authorId, restaurantId, data);
   if (!updatedReview.author) {
        throw new Error ("Автор созданного отзыва не найден");
   }
    const avatarBucket = updatedReview.author?.avatar?.bucket;
    const avatarKey = updatedReview.author?.avatar?.key;
    const avatar = avatarBucket && avatarKey ? buildImageUrl(avatarBucket, avatarKey) : '/images/avatar.svg';
    const preparedData = {
        ...updatedReview,
        author: {
            username: updatedReview.author.username,
            avatar,
            reviewsCount: updatedReview.author._count.reviews,
            isDeleted: false,
        },
    };
    return preparedData;
}