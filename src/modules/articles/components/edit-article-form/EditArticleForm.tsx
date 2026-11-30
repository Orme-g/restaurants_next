"use client";
import React, {useState} from "react";

// Hooks
import { useForm, Controller, SubmitHandler } from "react-hook-form";
import { useSnackbar } from "@/shared/store/snackbar.store";

// UI
import { CustomInput } from "@/shared/ui/custom-input/CustomInput";
import { CustomTextarea } from "@/shared/ui/custom-textarea/CustomTextarea";
import { CustomSelect } from "@/shared/ui/custom-select/CustomSelect";
import { ContentEditor } from "@/widgets/content-editor";
import { ArticleRestaurantSelector } from "../ArticleRestaurantSelector/ArticleRestaurantSelector";
import { SingleImageUploader } from "@/shared/ui/single-image-uploader/SingleImageUploader";
import { articleTypeOptions } from "../../models/article.options";
import { Button } from "@/shared/ui/buttons/button/Button";

// Helpers 
import { zodResolver } from "@hookform/resolvers/zod";
import { articleFormPublishSchema } from "../../models/article.validators";

// Types
import type { IRestaurantsListItem } from "@/modules/restaurants/models/restaurant.dto";
import type { TTopicOption } from "../../models/article.types";
import type { IArticleForEditDTO } from "../../models/article.dto";
import type { TContentEditorApi } from "@/widgets/content-editor/ui/ContentEditor";
import type { TSingleImageUploaderItem } from "@/shared/ui/single-image-uploader/SingleImageUploader";
import type { TArticleFormPublishSchema, TArticleUpdatePayloadSchema } from "../../models/article.validators";

import styles from './EditArticleForm.module.scss';

interface IEditArticleFormProps {
    initialData: IArticleForEditDTO;
    restaurants: IRestaurantsListItem[];
    topics: TTopicOption[];
};

export const EditArticleForm: React.FC<IEditArticleFormProps> = ({initialData, restaurants, topics}) => {
    const { 
        title, 
        shortDescription, 
        content, 
        mainImage,
        status,
        type,
        restaurants: articleRestaurants,
        topics: articleTopics, 
    } = initialData;
    const [articleImage, setArticleImage] = useState<TSingleImageUploaderItem | null>(mainImage);
    const [contentEditorApi, setContentEditorApi] = useState<TContentEditorApi | null>(null);
    const [imageError, setImageError] = useState<string>();
    const [editorErrors, setEditorErrors] = useState<string[]>([]);
    const callSnacknar = useSnackbar((state) => state.callSnackbar);
    const handleImageChange = (item: TSingleImageUploaderItem | null) => {
        setArticleImage(item);
        setImageError(undefined);
    };
    const topicsOptions = topics.map((topic) => ({ value: topic.id, label: topic.name }));
    const {
        control,
        register,
        handleSubmit,
        formState: {errors, isSubmitting},
    } = useForm({
        resolver: zodResolver(articleFormPublishSchema),
        defaultValues: {
            title,
            shortDescription,
            type,
            restaurants: articleRestaurants,
            topics: articleTopics,
        }
    });

    const onSubmit: SubmitHandler<TArticleFormPublishSchema> = async (data) => {
        const isArticleImageSet = articleImage;
        let hasErrors = false;
        if (!isArticleImageSet) {
            setImageError('Выберите изображение статьи');
            hasErrors = true;
        } else if (articleImage.exceedsMaxSize) {
            hasErrors = true;
            setImageError('Максимальный размер изображения - 5мб');
        }
        const content = await contentEditorApi?.save().catch(() => callSnacknar({type: 'error', text: 'Ошибка сохранения данных редактора'}));
        if (content?.blocks.length === 0) {
            hasErrors = true;
            setEditorErrors(['Статья пустая']);
        }
        if (hasErrors || !content || !articleImage) {
            return;
        }
        const formData = new FormData();
        const payload: TArticleUpdatePayloadSchema = {
            ...data,
            status: 'PUBLISHED',
            content,
            mainImage: articleImage.kind === 'remote' ? { kind: 'remote', mediaId: articleImage.mediaId! } : { kind: 'local' },
        };
        try {
            const editorImageFiles = contentEditorApi?.getImageFiles(content);
            formData.append('payload', JSON.stringify(payload));
            if (articleImage?.kind === 'local') {
                formData.append('mainImage', articleImage.file);
            }
            editorImageFiles?.forEach((file, imageId) => {
            formData.append(`imageFiles.${imageId}`, file);
        });
        } catch {
            callSnacknar({type: 'error', text: 'Ошибка при подготовке изображений к отправке'});
            return;
        }
        
    };

    return (
        <form className={styles["add-article-form"]} onSubmit={handleSubmit(onSubmit)}>
            <div className={styles["add-article-form__inputs-wrapper"]}>
                <CustomInput 
                    label="Название статьи*" 
                    {...register('title')}
                    error={errors.title?.message}
                />
                <CustomTextarea 
                    label="Краткое описание*" 
                    rows={4} 
                    {...register('shortDescription')}
                    error={errors.shortDescription?.message}
                />
                <Controller 
                    name="type"
                    control={control}
                    render={({field}) => (
                        <CustomSelect 
                            label="Выберите тип статьи*"
                            options={articleTypeOptions}
                            value={field.value}
                            onChangeValue={field.onChange}
                            className={styles["add-article-form__select"]}
                            error={errors.type?.message}
                        />
                    )}
                />
                <Controller 
                    name="topics"
                    control={control}
                    render={({field}) => (
                        <CustomSelect 
                            label="Выберите темы статьи"
                            options={topicsOptions}
                            value={field.value}
                            onChangeValue={field.onChange}
                            multiselect
                            className={styles["add-article-form__select"]}
                        />
                    )}
                />
                <div className={styles["add-article-form__uploader-wrapper"]}>
                    <SingleImageUploader 
                        value={articleImage} 
                        onChange={handleImageChange} 
                        label="Изображение для карточки" 
                        maxSize={5} 
                        error={imageError}
                    />
                </div>
                <ContentEditor 
                    placeholder="Содержание статьи" 
                    tools={['Header', 'List', 'Quote', 'Image', 'Gallery']} 
                    initialData={content}
                    errors={editorErrors}
                    onReady={setContentEditorApi}
                />
                <Controller
                    name="restaurants"
                    control={control}
                    render={({field}) => (
                        <ArticleRestaurantSelector 
                            restaurants={restaurants} 
                            value={field.value ?? []}
                            onChange={field.onChange}
                        />
                    )}
                />
                <div className={styles["add-article-form__buttons-wrapper"]}>
                    <Button
                        variant="green" 
                        type="submit"
                    >Опубликовать</Button>
                    <Button 
                        className={styles["add-article-form__draft-btn"]}
                        variant="orange" 
                        type="button"
                    >
                        {status === 'PUBLISHED' ? 'Снять с публикации' : 'Сохранить черновик'}
                    </Button>
                    <Button 
                        variant="red" 
                        type="button"
                    >Очистить</Button>
                </div>
            </div>
        </form>
    )
};