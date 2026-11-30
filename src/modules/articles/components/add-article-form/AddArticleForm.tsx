"use client";

import React, {useState} from "react";

// Hooks
import { useForm, Controller, SubmitHandler } from "react-hook-form";
import { useSnackbar } from "@/shared/store/snackbar.store";
import { useCreateArticle } from "../../api/useArticles";
import { useRouter } from "next/navigation";

// UI
import { CustomInput } from "@/shared/ui/custom-input/CustomInput";
import { CustomTextarea } from "@/shared/ui/custom-textarea/CustomTextarea";
import { CustomSelect } from "@/shared/ui/custom-select/CustomSelect";
import { ContentEditor } from "@/widgets/content-editor";
import { ArticleRestaurantSelector } from "../ArticleRestaurantSelector/ArticleRestaurantSelector";
import { SingleImageUploader } from "@/shared/ui/single-image-uploader/SingleImageUploader";
import { articleTypeOptions } from "../../models/article.options";
import { Button } from "@/shared/ui/buttons/button/Button";
import { ButtonLink } from "@/shared/ui/buttons/button/ButtonLink";

// Helpers 
import { zodResolver } from "@hookform/resolvers/zod";
import { articleFormPublishSchema } from "../../models/article.validators";
import { AppClientError } from "@/core/error/appClientError";
import z from "zod";

// Types
import type { IRestaurantsListItem } from "@/modules/restaurants/models/restaurant.dto";
import type { TTopicOption } from "../../models/article.types";
import type { TContentEditorApi } from "@/widgets/content-editor/ui/ContentEditor";
import type { TSingleImageUploaderItem, TSingleImageUploaderLocalItem } from "@/shared/ui/single-image-uploader/SingleImageUploader";
import { TArticleFormPublishSchema, TArticleCreatePayloadSchema, articleFormDraftSchema, } from "../../models/article.validators";

import styles from './AddArticleForm.module.scss';

interface IAddArticleFormProps {
    restaurants: IRestaurantsListItem[];
    topics: TTopicOption[];
};

export const AddArticleForm: React.FC<IAddArticleFormProps> = ({restaurants, topics}) => {
    const [articleImage, setArticleImage] = useState<TSingleImageUploaderLocalItem | null>(null);
    const [contentEditorApi, setContentEditorApi] = useState<TContentEditorApi | null>(null);
    const [imageError, setImageError] = useState<string>();
    const [editorErrors, setEditorErrors] = useState<string[]>([]);
    const [isSavingDraft, setIsSavingDraft] = useState<boolean>(false);
    const callSnackbar = useSnackbar((state) => state.callSnackbar);
    const router = useRouter();
    const { mutateAsync: createArticle, isPending, isSuccess, data: createdArticle } = useCreateArticle();
    const handleImageChange = (item: TSingleImageUploaderItem | null) => {
        if (!item) {
            setArticleImage(null);
            return;
        } 
        if (item?.kind === 'local') {
            setArticleImage(item);
            setImageError(undefined);
        }
    };
    const topicsOptions = topics.map((topic) => ({ value: topic.id, label: topic.name }));
    const {
        control,
        register,
        handleSubmit,
        formState: {errors, isSubmitting},
        getValues,
        setError, 
        clearErrors,
        reset,
    } = useForm({
        resolver: zodResolver(articleFormPublishSchema),
        defaultValues: {
            title: '',
            shortDescription: '',
            type: 'RESTAURANT_REVIEW',
            restaurants: [],
            topics: [],
        }
    });
    const handleClearForm = async () => {
        reset();
        await contentEditorApi?.clear();
        setArticleImage(null);
        setEditorErrors([]);
        setImageError('');
    };
    const handleSaveDraft = async () => {
        setIsSavingDraft(true);
        try {
            clearErrors();
            const data = getValues();
            const validatedDraft = articleFormDraftSchema.safeParse(data);
            if (!validatedDraft.success) {
                const fieldErrors = z.flattenError(validatedDraft.error).fieldErrors;
                for (const [field, messages] of Object.entries(fieldErrors)) {
                    const messageString = messages && messages.length > 0 ? messages.join('. ') : '';
                    if (!messageString) {
                        continue;
                    }
                    setError(field as keyof typeof data, {
                        type: 'manual',
                        message: messageString,
                    })
                }
                return;
            }
            const content = await contentEditorApi?.save().catch(() => callSnackbar({type: 'error', text: 'Ошибка сохранения данных редактора'}));
            if (!content) {
                return;
            }
            const formData = new FormData();
            const payload: TArticleCreatePayloadSchema = {
                ...validatedDraft.data,
                status: 'DRAFT',
                content,
            };
            formData.append('payload', JSON.stringify(payload));
            if (articleImage) {
                formData.append('mainImage', articleImage.file);
            }
            try {
                const editorImageFiles = contentEditorApi?.getImageFiles(content);
                editorImageFiles?.forEach((file, imageId) => {
                    formData.append(`imageFiles.${imageId}`, file);
                });
            } catch {
                callSnackbar({type: 'error', text: 'Ошибка при подготовке изображений к отправке'});
                return;
            }
            await createArticle(formData)
            .then((result) => {
                const {id, status} = result;
                if (status === 'DRAFT') {
                    callSnackbar({type: 'success', text: 'Черновик успешно сохранён'});
                    router.replace(`/admin/articles/${id}/edit`);
                }
            })
            .catch((error) => {
                let message: string;
                    if (error instanceof AppClientError) {
                        message = error.message;
                    } else {
                        message = 'Ошибка сохранения статьи';
                    }
                    callSnackbar({type: 'error', text: message});
            });
        } finally {
            setIsSavingDraft(false);
        }
    };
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
        const content = await contentEditorApi?.save().catch(() => callSnackbar({type: 'error', text: 'Ошибка сохранения данных редактора'}));
        if (content?.blocks.length === 0) {
            hasErrors = true;
            setEditorErrors(['Статья пустая']);
        }
        if (hasErrors || !content) {
            return;
        }
        const formData = new FormData();
        const payload: TArticleCreatePayloadSchema = {
            ...data,
            status: 'PUBLISHED',
            content,
        };
        formData.append('payload', JSON.stringify(payload));
        if (articleImage) {
            formData.append('mainImage', articleImage.file);
        }
        try {
            const editorImageFiles = contentEditorApi?.getImageFiles(content);
            editorImageFiles?.forEach((file, imageId) => {
                formData.append(`imageFiles.${imageId}`, file);
            });
        } catch {
            callSnackbar({type: 'error', text: 'Ошибка при подготовке изображений к отправке'});
            return;
        }
        await createArticle(formData)
        .then( async (result) => {
            if (result.status === 'PUBLISHED') {
                callSnackbar({text: 'Статья успешно опубликована', type: 'success'})
                await handleClearForm();
            }
        })
        .catch((error) => {
            let message: string;
                if (error instanceof AppClientError) {
                    message = error.message;
                } else {
                    message = 'Ошибка публикации статьи';
                }
                callSnackbar({type: 'error', text: message});
        });
    };
    if (isSuccess && createdArticle.status === 'PUBLISHED') {
        const { id, title, slug } = createdArticle;
        return (
            <div className={styles["add-article-form__success"]}>
                <div className={styles["add-article-form__success-text"]}>
                    Статья <span>{title}</span> успешно добавлена
                </div>
                <div className={styles["add-article-form__success-buttons"]}>
                    <ButtonLink variant="green" href={`/articles/${slug}`}>
                        Посмотреть статью
                    </ButtonLink>
                    <ButtonLink variant="red" href={`/admin/articles/${id}/edit`}>
                        Редактировать
                    </ButtonLink>
                    <ButtonLink variant="green" href={`/admin/articles/new`}>
                        Новая статья
                    </ButtonLink>
                </div>
            </div>
        )
    }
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
                        disabled={isSubmitting || isPending || isSavingDraft}
                    >Добавить статью</Button>
                    <Button 
                        className={styles["add-article-form__draft-btn"]}
                        variant="orange" 
                        type="button"
                        disabled={isSubmitting || isPending || isSavingDraft}
                        onClick={handleSaveDraft}
                    >Сохранить черновик</Button>
                    <Button 
                        variant="red" 
                        type="button"
                        disabled={isSubmitting || isPending|| isSavingDraft}
                        onClick={handleClearForm}
                    >Очистить</Button>
                </div>
            </div>
        </form>
    )
};