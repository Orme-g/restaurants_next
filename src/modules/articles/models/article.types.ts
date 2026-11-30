import type { Topic } from '@/generated/prisma';
import type { TArticlePayloadPublishSchema } from './article.validators';
import type { Prisma, ArticleTypes, ArticleStatus } from '@/generated/prisma';

export type TTopicOption = Pick<Topic, "id" | "name">;

export interface ICreateArticleRepoPayload extends Omit<TArticlePayloadPublishSchema, 'restaurants' | 'topics' | 'content'> {
    id: string;
    slug: string;
    content: Prisma.InputJsonValue;
    mainImageId: string;
    status: "PUBLISHED";
    publishedAt: Date;
    authorId: string;
    images: {
        create: {
            mediaId: string;
        }[],
    };
    restaurants: {
        create: {
            restaurantId: string;
        }[],
    };
    topics: {
        create: {
            topicId: string;
        }[],
    };
};

export interface ICreateArticleRepoDraftPayload extends Omit<ICreateArticleRepoPayload, 'slug' | 'publishedAt' | 'mainImageId' | 'status' | 'type' | 'shortDescription'> {
    slug: null;
    status: 'DRAFT';
    publishedAt: null;
    mainImageId: string | null;
    type: ArticleTypes;
    shortDescription: string;
};

export interface IUpdateArticleRepoPayload {
    title: string;
    slug: string | null;
    shortDescription: string;
    content: Prisma.InputJsonValue;
    type: ArticleTypes;
    status: ArticleStatus;
    mainImageId: string | null;
    publishedAt: Date | null;
    images: {
        deleteMany: Record<string, never>;
        create: { mediaId: string }[];
    };
    topics: {
        deleteMany: Record<string, never>;
        create: { topicId: string }[];
    };
    restaurants: {
        deleteMany: Record<string, never>;
        create: { restaurantId: string }[];
    };
}
