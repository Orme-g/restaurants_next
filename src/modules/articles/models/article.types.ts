import type { Topic } from '@/generated/prisma';
import type { TArticlePayloadPublishSchema } from './article.validators';
import type { Prisma, ArticleTypes } from '@/generated/prisma';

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
    type: ArticleTypes | null;
    shortDescription: string;
};