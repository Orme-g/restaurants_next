"use client";
import React from "react";

// Hooks
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { TReviewFormData, reviewFormSchema } from "../../models/review.validators";
import { usePostRestaurantReview, useUpdateRestaurantReview } from "../../api/useReviews";
import { useSnackbar } from "@/shared/store/snackbar.store";
import { useRouter } from "next/navigation";

// UI
import { Button } from "@/shared/ui/buttons/button/Button";
import Rating from "@mui/material/Rating";
import { CustomTextarea } from "@/shared/ui/custom-textarea/CustomTextarea";

// Types
import { AppClientError } from "@/core/error/appClientError";
import styles from "./ReviewForm.module.scss";

interface IReviewForm {
    restaurantId: string;
    displayHandler: () => void;
    initialData?: TReviewFormData;
    isEditing?: boolean;
}
export const ReviewForm: React.FC<IReviewForm> = ({restaurantId, displayHandler, initialData, isEditing}) => {
    const router = useRouter();
    const { mutateAsync: postReview, isPending: isCreating } = usePostRestaurantReview(restaurantId);
    const { mutateAsync: updateReview, isPending: isUpdating } = useUpdateRestaurantReview(restaurantId)

    const callSnackbar = useSnackbar((state) => state.callSnackbar);
    const {
        register,
        control,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(reviewFormSchema),
        defaultValues: {
            positiveText: initialData?.positiveText ?? '',
            negativeText: initialData?.negativeText ?? '',
            rating: initialData?.rating ?? 1,
        },
    });
    const onSubmit = async (data: TReviewFormData) => {
        if (isEditing) {
            updateReview(data)
            .then(() => {
                displayHandler();
                callSnackbar({type: 'success', text: 'Изменения отправлены на модерацию'});
                router.refresh();
            })
            .catch((error) => {
                let message;
                if (error instanceof AppClientError) {
                    message = error.message;
                } else {
                    message = 'Ошибка редактирования отзыва';
                }
                callSnackbar({type: 'error', text: message, duration: 8000});
            })
        } else {
            postReview(data)
            .then(() => {
                displayHandler();
                callSnackbar({type: 'success', text: 'Отзыв отправлен на модерацию'});
            })
            .catch((error) => {
                let message;
                if (error instanceof AppClientError) {
                    message = error.message;
                } else {
                    message = 'Ошибка отправки отзыва';
                }
                callSnackbar({type: 'error', text: message, duration: 8000});
            })
        }
    };
    return (
        <>
            <form className={styles['review-form']} onSubmit={handleSubmit(onSubmit)}>
                <CustomTextarea
                    label="Что понравилось"
                    {...register("positiveText")}
                    error={errors.positiveText?.message}
                    rows={3}
                />
                <CustomTextarea
                    label="Что не понравилось"
                    {...register("negativeText")}
                    error={errors.negativeText?.message}
                    rows={3}
                />
                <div className={styles['review-form__footer']}>
                    <Controller 
                        name="rating"
                        control={control}
                        render={({field}) => (
                            <Rating
                            size="large"
                            name={field.name}
                            value={field.value}
                            precision={0.5}
                            onBlur={field.onBlur}
                            onChange={(_, newValue) => {
                                field.onChange(newValue as number);
                            }}
                            className={styles['review-form__rating']}
                            />
                        )}
                    />
                    <Button variant="primary" type="submit" disabled={isCreating || isUpdating}>
                        Отправить
                    </Button>
                    <Button variant="primary" type="button" onClick={displayHandler}>Отмена</Button>
                </div>
            </form>
        </>
    );
};

