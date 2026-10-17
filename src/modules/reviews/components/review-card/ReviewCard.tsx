import React, { useState } from "react";
import Image from "next/image";
import clsx from "clsx";

// Hooks
import { useAuthStore } from "@/shared/store/auth.store";

// UI
import Rating from "@mui/material/Rating";
import { Button } from "@/shared/ui/buttons/button/Button";
import { ReviewForm } from "../review-form/ReviewForm";

import { calculateExperience } from "@/entities/user/lib/calculateExperience";
import { transformDate } from "@/shared/lib/transformDate";
import type { IReviewDTO } from "../../models/review.types";
import styles from "./ReviewCard.module.scss";
interface ReviewItemProps {
    data: IReviewDTO;
    restaurantId: string;

}

const ReviewCard: React.FC<ReviewItemProps> = ({ data, restaurantId }) => {
    const [isEditing, setIsEditing] = useState(false);
    const currentUserId = useAuthStore((state) => state.userData?.id);
    const { authorId, positiveText, negativeText, rating, createdAt, author, status } = data;
    const date = transformDate(createdAt);
    const { avatar, username, reviewsCount, isDeleted } = author;
    const toggleEditing = () => {
        setIsEditing((state) => !state);
    };
    const isOwn = Boolean(currentUserId) && currentUserId === authorId;
    return (
        <div className={styles["review-card"]}>
            <div className={styles["review-card__header"]}>
                <div className={styles["review-card__header-left"]}>
                    <Image src={avatar} alt={`${username}-avatar`} height={70} width={70} />
                </div>
                <div className={styles["review-card__center"]}>
                    <div className={styles["review-card__username"]}>{username}</div>
                    {   !isDeleted &&
                        <div className={styles["review-card__userstatus"]}>
                            {calculateExperience(reviewsCount)}
                        </div>
                    }
                </div>
                <div className={styles["review-card__header-right"]}>
                    <div className={styles["review-card__rating"]}>
                        <Rating
                            name="rating"
                            value={rating}
                            precision={0.5}
                            readOnly
                            sx={{
                                "@media (max-width: 480px)": {
                                    fontSize: "14px",
                                },
                            }}
                        />
                    </div>
                    <div className={styles["review-card__date"]}>{date}</div>
                    { isOwn && 
                        <div className={styles["review-card__status"]}>
                            <span className={clsx(
                                styles["review-card__status-sign"],
                                status === 'PENDING' && styles["is-pending"],
                                status === 'PUBLISHED' && styles["is-published"],
                                status === 'REJECTED' && styles["is-rejected"],
                                )}></span>
                            <span className={styles["review-card__status-text"]}>
                                { status === 'PENDING' ? 'На модерации' : status === "REJECTED" ? 'Отклонён' : 'Опубликован' }
                            </span>
                        </div>
                    }
                </div>
            </div>
            { isEditing ? 
                <div className={styles["review-card__form"]}>
                    <ReviewForm 
                    restaurantId={restaurantId} 
                    displayHandler={toggleEditing} 
                    initialData={{positiveText, negativeText, rating}} 
                    isEditing={true}
                    />
                </div>
                :
                <div className={styles["review-card__body"]}>
                    <div className={styles["review-card__title"]}>Понравилось:</div>
                    <div className={styles["review-card__value"]}>{positiveText}</div>
                    <div className={styles["review-card__title"]}>Не понравилось:</div>
                    <div className={styles["review-card__value"]}>{negativeText}</div>
                    <div className={styles["review-card__title"]}>Оценка:</div>
                    <div className={styles["review-card__value"]}>{rating}</div>
                    {
                        isOwn && <Button 
                        className={styles["review-card__edit-btn"]} 
                        variant="primary" 
                        type="button"
                        onClick={toggleEditing}
                        >
                            Редактировать
                        </Button>
                    }
                </div>
            }
        </div>
    );
};

export default ReviewCard;
