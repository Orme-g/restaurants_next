import type { ReviewStatus } from "@/generated/prisma";

export interface IReviewAuthorData {
    username: string;
    avatar: string;
    reviewsCount: number;
    isDeleted: boolean;
}

export interface IReviewDTO {
    id: string;
    authorId: string | null;
    positiveText: string;
    negativeText: string;
    rating: number;
    status: ReviewStatus;
    author: IReviewAuthorData;
    createdAt: Date;
    updatedAt: Date;
}

export interface IUpdateUserReviewServiceResult {
    review: IMyReviewDTO,
    restaurantSlug: string | null;
}

export interface IMyReviewDTO extends IReviewDTO {
    moderationComment: string | null;
};

export interface IReviewsListDTO {
    reviews: IReviewDTO[];
    nextCursor: string | null;
}

export interface IModerationReviewDTO {
    id: string;
    positiveText: string;
    negativeText: string;
    rating: number;
    status: ReviewStatus;
    moderationComment: string | null;
    createdAt: Date;
    updatedAt: Date;
    restaurant: {
        id: string;
        name: string;
        slug: string;
    },
    author: {
        id: string;
        username: string;
    } | null;
}

export interface IModeratedReviewDTO {
    id: string;
    restaurantId: string;
    status: 'PUBLISHED' | 'REJECTED';
    restaurantSlug: string | null;
}

export interface IModerationReviewListDTO {
    reviews: IModerationReviewDTO[];
    nextCursor: string | null;
}

export interface INewReviewRepoData {
    restaurantId: string;
    authorId: string;
    positiveText: string;
    negativeText: string;
    rating: number;
}

export type TUpdateReviewRepoData = Omit<INewReviewRepoData, 'restaurantId' | 'authorId'>;