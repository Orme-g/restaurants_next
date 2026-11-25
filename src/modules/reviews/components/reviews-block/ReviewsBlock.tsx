'use client';
import React from "react";
import { AddReview } from "../add-review/AddReview";
import ReviewCard from "../review-card/ReviewCard";

// UI
import { ReviewCardSkeleton } from "../review-card/ReviewCardSkeleton";

// Hooks
import { useRestaurantReviews } from "../../api/useReviews";
import { useAuthStore } from "@/shared/store/auth.store";
import { useSnackbar } from "@/shared/store/snackbar.store";

import styles from "./ReviewsBlock.module.scss";
import { Button } from "@/shared/ui/buttons/button/Button";
interface IReviewsBlockProps {
    restaurantId: string;
}

export const ReviewsBlock: React.FC<IReviewsBlockProps> = ({ restaurantId }) => {
    const callSnackbar = useSnackbar((state) => state.callSnackbar);
    const userId = useAuthStore((state) => state.userData?.id);
    const { data: reviewsList, isLoading, isError, hasNextPage, fetchNextPage, isFetchingNextPage } = useRestaurantReviews(restaurantId);
    const reviews = reviewsList?.pages.flatMap((page) => page.reviews);
    const visibleReviews = reviews?.filter((review) => review.authorId !== userId);
    const loadNextReviews = () => {
        fetchNextPage({throwOnError: true}).catch(() => callSnackbar({text: 'Ошибка загрузки отзывов. Попробуйте позже.', type: 'error'}));
    };
    if (isLoading) {
        return (
            <ul className={styles['reviews-block__reviews-list']}>
                <ReviewCardSkeleton />
                <ReviewCardSkeleton />
            </ul>
        )
    }
    if (isError && !reviewsList) {
        return <div className={styles['reviews-block__notice']}>Ошибка загрузки отзывов</div>;
    }

    return (
        <section className={styles["reviews-block"]}>
            <div className={styles['reviews-block__add-review']}>
                <AddReview restaurantId={restaurantId} />
            </div>
            {
                reviews?.length === 0 && <div className={styles['reviews-block__notice']}>Отзывов пока нет, оставьте первый</div>
            }
            { visibleReviews && visibleReviews.length > 0 &&
                <ul className={styles['reviews-block__reviews-list']}>
                    { visibleReviews.map((item) => <li key={item.id}><ReviewCard data={item} restaurantId={restaurantId} /></li>)}
                </ul>
            }
            {
                hasNextPage && 
                <Button 
                variant='green' 
                onClick={loadNextReviews}
                disabled={isFetchingNextPage}
                >
                    { isFetchingNextPage ? 'Загрузка...' : 'Загрузить ещё' }
                </Button>
            }
        </section>
    );
};
