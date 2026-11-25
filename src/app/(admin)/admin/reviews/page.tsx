'use client';

import { useEffect, useRef } from 'react';
// Hooks
import { useGetPendingReviews } from '@/modules/reviews/api/useReviews';
// UI
import { ReviewModerationCard } from '@/modules/reviews/components/review-moderation-card/ReviewModerationCard';
import { Spinner } from '@/shared/ui/spinner/Spinner';


import styles from './page.module.scss';

const AdminReviews = () => {
    const {data: pendingReviewsList, refetch, isFetching, isError, hasNextPage, fetchNextPage, isFetchingNextPage, isFetchNextPageError} = useGetPendingReviews();
    const pendingReviews = pendingReviewsList?.pages.flatMap((page) => page.reviews);
    const loadMoreRef = useRef<HTMLDivElement>(null);
    const handleRetry = () => {
        if (isFetchNextPageError) {
            fetchNextPage();
        } else {
            refetch();
        }
    };
    useEffect(() => {
        const element = loadMoreRef.current;
        if (!element || !hasNextPage || isFetching || isFetchNextPageError) {
            return;
        }
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                fetchNextPage();
            }
        }, {
            rootMargin: '200px',
        });
        observer.observe(element);
        return () => observer.disconnect();
    }, [hasNextPage, isFetching, isFetchNextPageError, fetchNextPage]);

    const loadingBadge = <div className={styles['reviews-moderation__loading']}>
                            <span className={styles['reviews-moderation__loading-spinner']}>
                                <Spinner />
                            </span>
                            <span className={styles['reviews-moderation__loading-text']}>Загрузка отзывов...</span>
                        </div>;
    const errorBtn = <button className={styles['reviews-moderation__error']} onClick={handleRetry} type='button'>
                            <span className={styles['reviews-moderation__error-text']}>Ошибка загрузки. Повторить попытку.</span>
                        </button>;
    if (isFetching && !pendingReviewsList) {
        return loadingBadge;
    }
    if (isError && !pendingReviewsList) {
        return errorBtn;
    }
    if (!pendingReviews) {
        return null;
    }
    if (pendingReviews.length === 0 && !hasNextPage) {
        return <p className={styles['reviews-moderation__notice']}>Нет отзывов ожидающих модерацию</p>
    }
    return (
        <section className={styles['reviews-moderation']}>
            <h1 className={styles['reviews-moderation__title']}>Модерация отзывов</h1>
            <ul className={styles['reviews-moderation__list']}>
                {
                    pendingReviews.map((review) => {
                        return <li key={review.id}><ReviewModerationCard review={review}/></li>
                    })
                }
            </ul>
            { hasNextPage && <div ref={loadMoreRef} style={{ height: 1 }} aria-hidden="true" /> }
            { isFetchingNextPage && loadingBadge }
            { isFetchNextPageError && !isFetchingNextPage && errorBtn }
        </section>
    );
};

export default AdminReviews;

