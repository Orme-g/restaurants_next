
import type { TArticleFormBaseSchema, TArticlePayloadPublishSchema, TArticlePayloadDraftSchema, TArticleUpdatePayloadSchema } from "./article.validators";
import type { TEditorContent } from "@/shared/models/editor.validators";
import { ArticleStatus, ArticleTypes } from "@/generated/prisma";
import { TSingleImageUploaderRemoteItem } from "@/shared/ui/single-image-uploader/SingleImageUploader";

export interface ICreateArticleDTO {
    payload: TArticlePayloadPublishSchema;
    authorId: string;
    mainImage: Buffer;
    imageFiles: {
        imageId: string;
        buffer: Buffer;
    }[];
}

export interface ICreateArticleDraftDTO {
    payload: TArticlePayloadDraftSchema;
    authorId: string;
    mainImage?: Buffer;
    imageFiles: {
        imageId: string;
        buffer: Buffer;
    }[];
}

export interface ICreateArticlePublishResponseDTO {
    id: string;
    slug: string;
    title: string;
    status: "PUBLISHED";
}

export interface ICreateArticleDraftResponseDTO {
    id: string;
    slug: null;
    title: string;
    status: "DRAFT";
}

export type TCreateArticleResponseDTO = ICreateArticlePublishResponseDTO | ICreateArticleDraftResponseDTO;

export interface IArticleForEditDTO extends TArticleFormBaseSchema {
    id: string;
    slug: string | null;
    shortDescription: string;
    content: TEditorContent | undefined;
    status: ArticleStatus;
    type: ArticleTypes;
    mainImage: TSingleImageUploaderRemoteItem | null;
    publishedAt: Date | null,
};

export interface IUpdateArticleDTO {
    id: string;
    payload: TArticleUpdatePayloadSchema;
    mainImage?: Buffer;
    imageFiles: {
        imageId: string;
        buffer: Buffer;
    }[];
}

export interface IUpdateArticleResponseDTO {
    id: string;
    title: string;
    slug: string | null;
}