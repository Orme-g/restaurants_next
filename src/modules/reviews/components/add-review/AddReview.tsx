"use client";
import React, { useState } from "react";
import clsx from "clsx";
import Link from "next/link";

// Hooks
import { useAuthStore } from "@/shared/store/auth.store";
import { useMyReview } from "../../api/useReviews";

// UI
import { Button } from "@/shared/ui/buttons/button/Button";
import { ReviewForm } from "../review-form/ReviewForm";
import ReviewCard from "../review-card/ReviewCard";
import { Skeleton } from "@/shared/ui/skeleton/Skeleton";

import styles from "./AddReview.module.scss";


interface IAddReview {
    restaurantId: string;
}
export const AddReview: React.FC<IAddReview> = ({restaurantId}) => {
    const [displayForm, setDisplayForm] = useState(false);
    const { userData, isAuth } = useAuthStore();
    const { data: myReview, isLoading, isError } = useMyReview(restaurantId);

    const toggleDisplay = () => {
        setDisplayForm((display) => !display);
    };

    if (isAuth === null) {
        return null;
    }


    if (!userData || !isAuth) {
        return (
            <div className={styles["add-review__notice"]}>
                <Link href={'/login'} className={styles["add-review__notice-link"]}>Войдите</Link>, чтобы оставить отзыв
            </div>
        );
    }
    if (isLoading) {
        return (
            <div className={styles["add-review__skeletons"]}>
                <Skeleton variant={'text'} width={120} height={20} />
                <Skeleton variant={'text'} width={250} height={20} />
            </div>
        )
    }

    if (isError) {
        return (
            <div className={styles["add-review__notice"]}>Не удалось проверить наличие отзыва...</div>
        )
    }
    if (myReview) {
        const myReviewStatus = myReview.status;
        const moderationComment = myReview.moderationComment ?? 'Отзыв отклонён из-за нарушения правил сервиса.';
        return (
            <div className={styles['add-review']}>
                <div className={styles["add-review__notice"]}>Вы уже оставили отзыв к этому ресторану:</div>
                <ReviewCard data={myReview} restaurantId={restaurantId} />
                {myReviewStatus === 'REJECTED' && 
                <div className={styles["add-review__moderation"]}>
                    <p className={styles["add-review__moderation-title"]}>Отзыв возвращен модератором:</p>
                    <p className={styles["add-review__moderation-text"]}>{moderationComment}</p>
                </div>
                }
            </div>
        )
    }

    const { name } = userData;

    return (
        <div className={styles['add-review']}>
            <Button
                className={styles['add-review__toggle-form-btn']}
                variant='primary'
                onClick={toggleDisplay}
            >
                {displayForm ? 'Скрыть форму' : 'Написать отзыв'}
            </Button>

            <div
                className={clsx(
                    styles["add-review__wrapper"],
                    displayForm && styles["show"],
                )}
            >
                <div className={styles['add-review__inner-wrapper']}>
                    <div className={styles['add-review__form-wrapper']}>
                        <div className={styles["add-review__header"]}>
                            <div className={styles["add-review__username"]}>{name}</div>
                        </div>
                        <ReviewForm restaurantId={restaurantId} displayHandler={toggleDisplay} />
                    </div>
                </div>
            </div>
        </div>
    );
};
