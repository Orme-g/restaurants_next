'use client';
import React, { useState } from 'react';

// Hooks
import { useModerateReview } from '../../api/useReviews';

// UI
import { CustomTextarea } from '@/shared/ui/custom-textarea/CustomTextarea';
import { Button } from '@/shared/ui/buttons/button/Button';
import Link from 'next/link';
import { useSnackbar } from '@/shared/store/snackbar.store';

// Helpers
import { transformDate } from '@/shared/lib/transformDate';
import z from 'zod';

// Types
import type { IModerationReviewDTO } from '../../models/review.types';
import { reviewModerationSchema } from '../../models/review.validators';

import styles from './ReviewModerationCard.module.scss';

interface IReviewModerationCardProps {
	review: IModerationReviewDTO;
}

export const ReviewModerationCard: React.FC<IReviewModerationCardProps> = ({review}) => {
	const [comment, setComment] = useState<string>('');
	const [error, setError] = useState<string>();
	const {id, restaurant, author, rating, positiveText, negativeText, updatedAt, moderationComment} = review;
	const {mutateAsync: moderateReview, isPending} = useModerateReview(id);
	const callSnackbar = useSnackbar((state) => state.callSnackbar);
	const handleModeration = (status: 'PUBLISHED' | 'REJECTED') => {
		const validatedData = reviewModerationSchema.safeParse({
			status,
			expectedUpdatedAt: new Date(updatedAt).toISOString(),
			moderationComment: status === 'PUBLISHED' ? null : comment,
		});
		if (!validatedData.success) {
			const errors = z.flattenError(validatedData.error);
			setError(errors.fieldErrors.moderationComment?.join('\n'));
			return;
		}
		setError('');
		moderateReview(validatedData.data)
		.then((result) => {
			if (result.status === 'PUBLISHED') {
				callSnackbar({text: 'Отзыв одобрен', type: 'success'});
			} 
			if (result.status === 'REJECTED') {
				callSnackbar({text: 'Отзыв отклонён', type: 'info'});
			}
			setComment('');
		})
		.catch((error) => callSnackbar({text: error?.message ?? 'Ошибка модерации отзыва', type: 'error'}))
	};
	const date = transformDate(updatedAt);
	return (
		<article className={styles['review-moderation-card']}>
			<header className={styles['review-moderation-card__header']}>
				<div className={styles['review-moderation-card__restaurant']}>
					<h2 className={styles['review-moderation-card__title']}>
						<Link href={`/restaurants/${restaurant.slug}`}>{restaurant.name}</Link>
					</h2>
					<p className={styles['review-moderation-card__meta']}>
						<span>{author?.username ?? 'Аккаунт удалён'}</span>
						<time dateTime={new Date(updatedAt).toISOString()}>{date}</time>
					</p>
				</div>
				<p className={styles['review-moderation-card__status']}>
					<span className={styles['review-moderation-card__status-text']}>Ожидает проверки</span>
				</p>
			</header>

			<p className={styles['review-moderation-card__rating']}>
				Оценка пользователя <strong>{rating} / 5</strong>
			</p>

			<div className={styles['review-moderation-card__body']}>
				<section className={styles['review-moderation-card__section']}>
					<h3 className={styles['review-moderation-card__label']}>Плюсы</h3>
					<p className={styles['review-moderation-card__text']}>{positiveText}</p>
				</section>
				<section className={styles['review-moderation-card__section']}>
					<h3 className={styles['review-moderation-card__label']}>Минусы</h3>
					<p className={styles['review-moderation-card__text']}>{negativeText}</p>
				</section>
			</div>
			{
			moderationComment && 
			<div className={styles['review-moderation-card__previous']}>
				<h3 className={styles['review-moderation-card__label']}>Прошлая причина отказа в публикации</h3>
				<p className={styles['review-moderation-card__text']}>{moderationComment}</p>
			</div>
			}

			<footer className={styles['review-moderation-card__footer']}>
				<CustomTextarea 
				id={`textatea-${review.id}`}
				rows={3}
				label='Комментарий при возврате' 
				name='moderationComment' 
				placeholder='Объясните автору, что нужно исправить' 
				value={comment}
				onChange={(e) => setComment(e.target.value)}
				error={error}
				disabled={isPending}
				/>
				<div className={styles['review-moderation-card__actions']}>
					<Button 
					variant='green'
					onClick={() => handleModeration('PUBLISHED')}
					disabled={isPending}
					>
						Опубликовать
					</Button>
					<Button 
					variant='red'
					onClick={() => handleModeration('REJECTED')}
					disabled={isPending}
					>
						Вернуть на доработку
					</Button>
				</div>
			</footer>
		</article>
	);
}
