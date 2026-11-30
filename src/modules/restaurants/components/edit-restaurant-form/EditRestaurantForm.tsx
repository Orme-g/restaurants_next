'use client';
import React, {useState} from "react";

import { SubmitHandler, useForm, Controller } from "react-hook-form";
import { useUpdateRestaurant } from "../../api/useRestaurants";

// UI
import { ButtonLink } from "@/shared/ui/buttons/button/ButtonLink";
import { CustomInput } from "@/shared/ui/custom-input/CustomInput";
import { CustomTextarea } from "@/shared/ui/custom-textarea/CustomTextarea";
import { CustomSelect } from "@/shared/ui/custom-select/CustomSelect";
import { ImagesUploader } from "@/shared/ui/images-uploader/ImagesUploader";
import { SingleImageUploader } from "@/shared/ui/single-image-uploader/SingleImageUploader";
import { AddWorkingHours } from "@/widgets/add-working-hours/ui/AddWorkingHours";
import { AddRestaurantMenu } from "../add-restaurant-menu/AddRestaurantMenu";
import { Button } from "@/shared/ui/buttons/button/Button";
import { ContentEditor } from "@/widgets/content-editor";
import { useSnackbar } from "@/shared/store/snackbar.store";

// Helpers
import { restaurantFormSchema } from "../../models/restaurant.validators";
import { zodResolver } from "@hookform/resolvers/zod";
import { flattenErrors } from "@/shared/lib/flattenErrors";
import { AppClientError } from "@/core/error/appClientError";

// Types
import type { IEditRestaurantFormData, TCuisineOption } from "../../models/restaurant.types";
import type { TAddRestaurantFormData, TUpdateRestaurantPayloadSchema } from "../../models/restaurant.validators";
import type { TContentEditorApi } from "@/widgets/content-editor/ui/ContentEditor";
import type { TSingleImageUploaderItem } from "@/shared/ui/single-image-uploader/SingleImageUploader";
import type { TImagesUploaderItem } from "@/shared/ui/images-uploader/ImagesUploader";

import styles from "./EditRestaurantForm.module.scss";

interface IEditRestaurantFormProps {
    data: IEditRestaurantFormData;
    cuisines: TCuisineOption[];
}

export const EditRestaurantForm: React.FC<IEditRestaurantFormProps> = ({data, cuisines}) => {
    const { 
        id,
        name, 
        shortDescription, 
        description, 
        address, 
        averageBill, 
        phone, 
        city, 
        latitude, 
        longitude, 
        workingHours,
        menus,
        mainImage,
        images
    } = data;
    const [contentEditorApi, setContentEditorApi] = useState<TContentEditorApi | null>(null);
    const [editorErrors, setEditorErrors] = useState<string[]>([]);
    const [restaurantImage, setRestaurantImage] = useState<TSingleImageUploaderItem | null>(mainImage);
    const [imageError, setImageError] = useState<string>();
    const [galleryImages, setGalleryImages] = useState<TImagesUploaderItem[]>(images);
    const [galleryError, setGalleryError] = useState<string>();
    const cuisineOptions = cuisines.map((cuisine) => ({label: cuisine.name, value: cuisine.id}));
    const callSnackbar = useSnackbar((state) => state.callSnackbar);
    const {mutateAsync: updateRestaurant, isPending, isSuccess, data: updatedRestaurant} = useUpdateRestaurant(id);
    const {
        register,
        handleSubmit,
        control,
        formState: { errors, isSubmitting },
    } = useForm({
        resolver: zodResolver(restaurantFormSchema),
        defaultValues: {
            name: name,
            shortDescription: shortDescription,
            address: address,
            averageBill: averageBill,
            phone: phone,
            city: city,
            latitude: latitude,
            longitude: longitude,
            cuisines: data.cuisines,
            workingHours: workingHours,
            menus: menus,
        },
    });
    const handleImageChange = (item: TSingleImageUploaderItem | null) => {
        setRestaurantImage(item);
        if (item) {
            setImageError(undefined);
        }
    };
    const handleGalleryChange = (items: TImagesUploaderItem[]) => {
        setGalleryImages(items);
        if (items.length > 0) {
            setGalleryError(undefined);
        }
    };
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
        if (hasErrors || !description || !restaurantImage) {
            return;
        }
        const formData = new FormData();
        const payload: TUpdateRestaurantPayloadSchema = {
            ...data, 
            description,
            mainImage: restaurantImage.kind === 'remote' ? { kind: 'remote', mediaId: restaurantImage.mediaId!, } : { kind: 'local' },
            gallery: galleryImages.map((image) => {
                if (image.kind === 'remote') {
                    return {
                        kind: 'remote',
                        mediaId: image.mediaId!,
                        sortOrder: image.sortOrder,
                    };
                }
                return {
                    kind: 'local',
                    imageId: image.id,
                    sortOrder: image.sortOrder,
                };
            })
        };
        formData.append('payload', JSON.stringify(payload));
        if (restaurantImage.kind === 'local') {
            formData.append("mainImage", restaurantImage.file);
        };
        galleryImages.forEach((image) => {
            if (image.kind === 'local') {
                formData.append(`galleryFiles.${image.id}`, image.file);
            }
        });
        await updateRestaurant(formData)
            .then(() => {
                callSnackbar({type: 'success', text: 'Данные ресторана обновлены'})
            })
            .catch((error) => {
                if (error instanceof AppClientError) {
                    callSnackbar({type: 'error', text: error.message});
                } else {
                    callSnackbar({type: 'error', text: 'Ошибка редактирования ресторана'})
                }
            })
    }
    if (isSuccess && updatedRestaurant) {
        const {slug, name} = updatedRestaurant;
        return (
            <div className={styles['edit-restaurant-form__success']}>
                <h2 className={styles["edit-restaurant-form__title"]}>Ресторан <span>{name}</span> успешно обновлён</h2>
                <ButtonLink href={`/restaurants/${slug}`}>
                    Посмотреть изменения
                </ButtonLink>
            </div>
        )
    }
    return (
            <form className={styles["edit-restaurant-form"]} onSubmit={handleSubmit(onSubmit)}>
                <h2 className={styles["edit-restaurant-form__title"]}>Редактирование ресторана: <span>{name}</span></h2>
                <div className={styles["edit-restaurant-form__inputs-wrapper"]}>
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
                            className={styles["edit-restaurant-form__select"]}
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
                        initialData={description} 
                        errors={editorErrors} 
                        onReady={setContentEditorApi} 
                    />
                    <Controller 
                    name="city"
                    control={control}
                    render={(({field}) => (
                        <CustomSelect 
                            className={styles["edit-restaurant-form__select"]}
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
                    <div className={styles["edit-restaurant-form__uploader-wrapper"]}>
                        <SingleImageUploader 
                        value={restaurantImage}
                        label="Изображение для карточки*" 
                        maxSize={5} 
                        onChange={handleImageChange}
                        error={imageError}
                        />
                    </div>
                    <div className={styles["edit-restaurant-form__uploader-wrapper"]}>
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
                <Button disabled={isSubmitting || isPending} variant="green" type="submit">Обновить ресторан</Button>
        </form>
    )
};
