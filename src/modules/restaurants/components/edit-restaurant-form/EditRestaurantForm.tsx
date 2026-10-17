'use client';
import React, {useState} from "react";

import { SubmitHandler, useForm, Controller } from "react-hook-form";
import { updateRestaurant } from "../../api";

// UI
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
import { validateWorkingHours } from "../../lib/validateWorkingHours";
import { ValidateMenus } from "../../lib/validateMenus";

// Types
import type { IAddRestaurantFormData, IEditRestaurantFormData, TCuisineOption } from "../../models/restaurant.types";
import type { IEditRestaurantPayload } from "../../models/restaurant.types";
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
    const {
        register,
        handleSubmit,
        reset,
        control,
        formState: { errors, isSubmitting },
    } = useForm<IAddRestaurantFormData>({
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
    const onSubmit: SubmitHandler<IAddRestaurantFormData> = async (data) => {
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
        const description = await contentEditorApi?.save();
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
        const payload: IEditRestaurantPayload = {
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
        const response = await updateRestaurant(formData, id);
        if (response.status === 'success') {
            reset({
                name: '',
                shortDescription: '',
                address: '',
                averageBill: undefined,
                phone: '',
                city: '',
                latitude: undefined,
                longitude: undefined,
                cuisines: [],
                workingHours: [],
                menus: [],
            });
            await contentEditorApi?.clear();
            setRestaurantImage(null);
            setGalleryImages([]);
            callSnackbar({type: 'success', text: response.message});
        } else {
            callSnackbar({type: 'error', text: response.message});
        }
    }
    return (
            <form className={styles["edit-restaurant-form"]} onSubmit={handleSubmit(onSubmit)}>
                <h2 className={styles["edit-restaurant-form__title"]}>Редактирование ресторана {name}</h2>
                <div className={styles["edit-restaurant-form__inputs-wrapper"]}>
                    <CustomInput 
                        label={"Название *"} 
                        placeholder={"Название ресторана..."} 
                        {...register("name", {
                            required: "Введите название ресторана",
                            minLength: {
                                value: 2,
                                message: "Название должно быть не короче 2 символов",
                            },
                        })}
                        error={errors.name?.message}
                    />
                    <CustomInput 
                        label={"Адрес *"} 
                        placeholder={"Адрес ресторана..."} 
                        {...register("address", {
                            required: "Введите адрес ресторана",
                        })}
                        error={errors.address?.message}
                    />
                    <CustomInput 
                        label={"Средний чек"} 
                        type="number"
                        min={0}
                        placeholder={"Средний чек..."} 
                        {...register("averageBill", {
                            min: {
                                value: 0,
                                message: "Средний чек не может быть отрицательным",
                            },
                        })}
                        error={errors.averageBill?.message}
                    />
                    <Controller
                        name="workingHours"
                        control={control}
                        rules={{
                            validate: validateWorkingHours,
                        }}
                        render={({field}) => (
                            <AddWorkingHours 
                            label="Расписание работы:" 
                            value={field.value}
                            onChange={field.onChange}
                            error={errors.workingHours?.message}
                            />
                        )}

                    />
                    <Controller 
                        name="menus"
                        control={control}
                        rules={{
                            validate: ValidateMenus,
                        }}
                        render={({field}) => (
                            <AddRestaurantMenu
                            label="Меню ресторана:"
                            value={field.value}
                            onChange={field.onChange}
                            error={errors.menus?.message}
                            />
                        )}
                    />
                    <CustomInput 
                        label={"Номер телефона"} 
                        type="tel"
                        placeholder={"Номер телефона..."} 
                        {...register("phone", {
                            minLength: {
                                value: 5,
                                message: "Телефон слишком короткий",
                            },
                        })}
                        error={errors.phone?.message}
                    />
                    <CustomTextarea 
                        label={"Краткое описание *"}
                        placeholder={"Введите краткое описание. Оно будет выводиться в карточках ресторана."}
                        rows={4}
                        error={errors.shortDescription?.message}
                        {...register("shortDescription", {
                            required: "Добавьте короткое описание",
                            minLength: {
                                value: 10,
                                message: "Описание должно быть не короче 10 символов",
                            },
                        })}
                    />
                    <Controller 
                    name="cuisines"
                    control={control}
                    rules={{required: "Выберите кухню"}}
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
                    <ContentEditor label={"Полное описание*"} initialData={description} errors={editorErrors} onReady={setContentEditorApi} />
                    <Controller 
                    name="city"
                    control={control}
                    rules={{required: "Выберите город"}}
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
                        min: {
                            value: -90,
                            message: 'Широта должна быть в пределах от -90 до 90',
                        },
                        max: {
                            value: 90,
                            message: 'Широта должна быть в пределах от -90 до 90'    ,                    
                        },
                    })} 
                    error={errors.latitude?.message}
                    />
                    <CustomInput
                    label={"Долгота для карты"}
                    type="number"
                    {...register("longitude", {
                        min: {
                            value: -180,
                            message: 'Долгота должна быть в пределах от -180 до 180',
                        },
                        max: {
                            value: 180,
                            message: 'Долгота должна быть в пределах от -180 до 180'    ,                    
                        },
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
                        maxFiles={12} 
                        label="Фотографии для галереи*" 
                        maxSize={10} 
                        onChange={handleGalleryChange}
                        error={galleryError}
                        />
                    </div>
                </div>
                <Button disabled={isSubmitting} variant="green" type="submit">Обновить ресторан</Button>
        </form>
    )
};
