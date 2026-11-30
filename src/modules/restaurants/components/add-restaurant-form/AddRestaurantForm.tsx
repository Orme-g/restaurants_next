"use client";

import React, { useState } from "react";
import { SubmitHandler, useForm, Controller } from "react-hook-form";
import { useCreateRestaurant } from '../../api/useRestaurants';

// UI
import { CustomInput } from "@/shared/ui/custom-input/CustomInput";
import { CustomTextarea } from "@/shared/ui/custom-textarea/CustomTextarea";
import { CustomSelect } from "@/shared/ui/custom-select/CustomSelect";
import { ImagesUploader } from "@/shared/ui/images-uploader/ImagesUploader";
import { SingleImageUploader } from "@/shared/ui/single-image-uploader/SingleImageUploader";
import { AddWorkingHours } from "@/widgets/add-working-hours/ui/AddWorkingHours";
import { AddRestaurantMenu } from "../add-restaurant-menu/AddRestaurantMenu";
import { ContentEditor } from "@/widgets/content-editor";
import { Button } from "@/shared/ui/buttons/button/Button";
import { ButtonLink } from "@/shared/ui/buttons/button/ButtonLink";
import { useSnackbar } from "@/shared/store/snackbar.store";

// Helpers 
import { zodResolver } from "@hookform/resolvers/zod";
import { restaurantFormSchema } from "../../models/restaurant.validators";
import { flattenErrors } from "@/shared/lib/flattenErrors";
import { AppClientError } from "@/core/error/appClientError";

// Types
import type { TSingleImageUploaderItem, TSingleImageUploaderLocalItem }from '@/shared/ui/single-image-uploader/SingleImageUploader';
import type { TImagesUploaderItem, TImagesUploaderLocalItem } from "@/shared/ui/images-uploader/ImagesUploader";
import type { TAddRestaurantFormData, TCreateRestaurantPayloadSchema } from "../../models/restaurant.validators";
import type { TContentEditorApi } from "@/widgets/content-editor/ui/ContentEditor";
import type { TCuisineOption } from "../../models/restaurant.types";

import styles from './AddRestaurantForm.module.scss';

interface IAddRestaurantFormProps {
    cuisines: TCuisineOption[];
}

export const AddRestaurantForm: React.FC<IAddRestaurantFormProps> = ({cuisines}) => {
    const [contentEditorApi, setContentEditorApi] = useState<TContentEditorApi | null>(null);
    const [restaurantImage, setRestaurantImage] = useState<TSingleImageUploaderLocalItem | null>(null);
    const [imageError, setImageError] = useState<string>();
    const [galleryImages, setGalleryImages] = useState<TImagesUploaderLocalItem[]>([]);
    const [galleryError, setGalleryError] = useState<string>();
    const [editorErrors, setEditorErrors] = useState<string[]>([]);
    const cuisineOptions = cuisines.map((cuisine) => ({label: cuisine.name, value: cuisine.id}))
    const callSnackbar = useSnackbar((state) => state.callSnackbar)
    const {mutateAsync: createRestaurant, isPending, isSuccess, data: createdRestaurant} = useCreateRestaurant();
    const {
        register,
        handleSubmit,
        control,
        formState: { errors, isSubmitting },
    } = useForm({
        resolver: zodResolver(restaurantFormSchema),
        defaultValues: {
            name: "",
            shortDescription: "",
            address: "",
            averageBill: undefined,
            phone: "",
            city: "",
            latitude: undefined,
            longitude: undefined,
            cuisines: [],
            workingHours: [],
            menus: [],
        },
    });
    const handleGalleryChange = (items: TImagesUploaderItem[]) => {
        const localItems = items.filter((item) => item.kind === 'local');
        setGalleryImages(localItems);
        if (localItems.length > 0) {
            setGalleryError(undefined);
        }
    };

    const handleImageChange = (item: TSingleImageUploaderItem | null) => {
        if (!item) {
            setRestaurantImage(null);
            return;
        }
        if (item?.kind === 'local') {
            setRestaurantImage(item);
            setImageError(undefined);
        }
    }

    const onSubmit: SubmitHandler<TAddRestaurantFormData> = async (data) => {
        const isMainImageSet = restaurantImage;
        let hasErrors = false;
        if (!isMainImageSet) {
            setImageError('Выберите фото ресторана');
            hasErrors = true;
        } else if (restaurantImage.exceedsMaxSize) {
            hasErrors = true;
        }
        if (galleryImages.length < 3) {
            setGalleryError('Выберите минимум 3 изображения ресторана для галереи');
            hasErrors = true;
        }
        const sizeExceeded = galleryImages.some((item) => item.exceedsMaxSize);
        if (sizeExceeded) {
            hasErrors = true;
        }
        const description = await contentEditorApi?.save()
            .catch(() => callSnackbar({type: 'error', text: 'Ошибка сохранения поля с описанием ресторана'}));
        if (!description?.blocks.length) {
            setEditorErrors(['Добавьте описание ресторана']);
            hasErrors = true;
        } else {
            setEditorErrors([]);
        }
        if (hasErrors || !description) {
            return;
        }
        const formData = new FormData();
        const payload: TCreateRestaurantPayloadSchema = {
            ...data, 
            description,
            gallery: galleryImages.map((image) => {
                return {
                    kind: 'local',
                    imageId: image.id,
                    sortOrder: image.sortOrder,
                }
            })
        };
        formData.append('payload', JSON.stringify(payload));
        galleryImages.forEach((image) => {
            formData.append(`galleryFiles.${image.id}`, image.file);
        });
        if (restaurantImage) {
            formData.append('mainImage', restaurantImage.file);
        }

        await createRestaurant(formData)
        .then(() => callSnackbar({type: 'success', text: 'Ресторан успешно создан'}))
        .catch((error) => {
            let message: string;
            if (error instanceof AppClientError) {
                message = error.message;
            } else {
                message = 'Ошибка создания ресторана';
            }
            callSnackbar({type: 'error', text: message});
        });
    };
    if (isSuccess && createdRestaurant) {
        const {id, name, slug} = createdRestaurant;
        return (
            <div className={styles["add-restaurant-form__success"]}>
                <div className={styles["add-restaurant-form__success-text"]}>
                    Ресторан <span>{name}</span> успешно создан
                </div>
                <div className={styles["add-restaurant-form__success-buttons"]}>
                    <ButtonLink variant="green" href={`/restaurants/${slug}`}>
                        На страницу ресторана
                    </ButtonLink>
                    <ButtonLink variant="red" href={`/admin/restaurants/${id}/edit`}>
                        Редактировать
                    </ButtonLink>
                </div>
            </div>
        )
    }
    return (
        <form className={styles["add-restaurant-form"]} onSubmit={handleSubmit(onSubmit)}>
            <div className={styles["add-restaurant-form__inputs-wrapper"]}>
                <CustomInput 
                    label={"Название *"} 
                    placeholder={"Название ресторана..."} 
                    {...register("name")}
                    error={errors.name?.message}
                />
                <CustomInput 
                    label={"Адрес *"} 
                    placeholder={"Адрес ресторана..."} 
                    {...register("address")}
                    error={errors.address?.message}
                />
                <CustomInput 
                    label={"Средний чек"} 
                    type="number"
                    min={0}
                    placeholder={"Средний чек..."} 
                    {...register("averageBill", {
                        setValueAs: (value) => value === '' ? undefined : Number(value),
                    })}
                    error={errors.averageBill?.message}
                />
                <Controller
                    name="workingHours"
                    control={control}
                    render={({field}) => (
                        <AddWorkingHours 
                        label="Расписание работы:" 
                        value={field.value ?? []}
                        onChange={field.onChange}
                        error={flattenErrors(errors.workingHours).join('. ') || undefined}
                        />
                    )}
                />
                <Controller 
                    name="menus"
                    control={control}
                    render={({field}) => (
                        <AddRestaurantMenu
                        label="Меню ресторана:"
                        value={field.value ?? []}
                        onChange={field.onChange}
                        error={flattenErrors(errors.menus).join('. ') || undefined}
                        />
                    )}
                />
                <CustomInput 
                    label={"Номер телефона"} 
                    type="tel"
                    placeholder={"Номер телефона..."} 
                    {...register("phone", {
                            setValueAs: (value) => value.trim() === '' ? undefined : value.trim(),
                        })}
                    error={errors.phone?.message}
                />
                <CustomTextarea 
                    label={"Краткое описание *"}
                    placeholder={"Введите краткое описание. Оно будет выводиться в карточках ресторана."}
                    rows={4}
                    error={errors.shortDescription?.message}
                    {...register("shortDescription")}
                />
                <Controller 
                name="cuisines"
                control={control}
                render={({field}) => (
                    <CustomSelect
                        className={styles["add-restaurant-form__select"]}
                        label={'Выберите кухню*'}
                        multiselect
                        value={field.value}
                        onChangeValue={field.onChange}
                        error={errors.cuisines?.message}
                        options={cuisineOptions}
                    />
                )}
                />
                <ContentEditor 
                    label={"Полное описание*"} 
                    placeholder="Описание ресторана" 
                    errors={editorErrors} 
                    onReady={setContentEditorApi} 
                />
                <Controller 
                name="city"
                control={control}
                render={(({field}) => (
                    <CustomSelect 
                        className={styles["add-restaurant-form__select"]}
                        label={'Выберите город*'}
                        value={field.value}
                        onChangeValue={field.onChange}
                        error={errors.city?.message}
                        options={[{label: 'Москва', value: 'moscow'}, {label: 'Санкт-Петербург', value: 'saint-petersburg'}, {label: 'Ставрополь', value: 'stavropol'}, {label: 'Екатеринбург', value: 'ekaterinburg'}]}
                    />
                ))}
                />
                <CustomInput
                label={"Широта для карты"}
                type="number"
                {...register("latitude", {
                    setValueAs: (value) => value === '' ? undefined : Number(value),
                })} 
                error={errors.latitude?.message}
                />
                <CustomInput
                label={"Долгота для карты"}
                type="number"
                {...register("longitude", {
                    setValueAs: (value) => value === '' ? undefined : Number(value),
                })} 
                error={errors.longitude?.message}
                />
                <div className={styles["add-restaurant-form__uploader-wrapper"]}>
                    <SingleImageUploader 
                    value={restaurantImage}
                    label="Изображение для карточки*" 
                    maxSize={5} 
                    onChange={handleImageChange}
                    error={imageError}
                    />
                </div>
                <div className={styles["add-restaurant-form__uploader-wrapper"]}>
                    <ImagesUploader 
                    value={galleryImages}
                    maxFiles={20} 
                    label="Фотографии для галереи*" 
                    maxSize={10} 
                    onChange={handleGalleryChange}
                    error={galleryError}
                    />
                </div>
            </div>
            <Button disabled={isPending || isSubmitting} variant="green" type="submit">Добавить ресторан</Button>
        </form>
    );
};
