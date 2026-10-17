import { Skeleton } from "@/shared/ui/skeleton/Skeleton";
import cardStyles from './ReviewCard.module.scss';

export const ReviewCardSkeleton = () => {
    return (
        <div className={cardStyles['review-card']}>
            <div className={cardStyles['review-card__header']}>
                <div className={cardStyles['review-card__header-left']}>
                    <Skeleton variant={'circle'} height={70} width={70} />
                </div>
                <div className={cardStyles['review-card__header-center']}>
                    <Skeleton variant={'text'} height={20} width={80} />
                </div>
                <div className={cardStyles['review-card__header-right']}>
                    <Skeleton variant={'text'} height={20} width={90} />
                    <Skeleton variant={'text'} height={16} width={120} />
                </div>
            </div>
            <div className={cardStyles["review-card__body"]}>
                <div className={cardStyles["review-card__title"]}>
                    <Skeleton variant={'text'} height={20} width={120} />
                </div>
                <div className={cardStyles["review-card__value"]}>
                    <Skeleton variant={'text'} height={40} width={300} />
                </div>
                <div className={cardStyles["review-card__title"]}>
                    <Skeleton variant={'text'} height={20} width={150} />
                </div>
                <div className={cardStyles["review-card__value"]}>
                    <Skeleton variant={'text'} height={40} width={350} />
                </div>
                <div className={cardStyles["review-card__title"]}>
                    <Skeleton variant={'text'} height={20} width={60} />
                </div>
                <div className={cardStyles["review-card__value"]}>
                    <Skeleton variant={'text'} height={20} width={30} />
                </div>
            </div>
        </div>
    )
};
