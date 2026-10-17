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

export interface IReviewsListDTO {
    reviews: IReviewDTO[];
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