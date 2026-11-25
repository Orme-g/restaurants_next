import type { TArticlePayloadPublishSchema, TArticlePayloadDraftSchema } from "./article.validators";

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

export interface ICreateArticleResponseDTO {
    id: string;
    slug: string;
    title: string;
}

export type TCreateArticleDraftResponseDTO = Omit<ICreateArticleResponseDTO, 'slug'>;