import type { TEditorContent } from "@/shared/models/editor.validators";
import type { TSingleImageUploaderRemoteItem } from "@/shared/ui/single-image-uploader/SingleImageUploader";
import type { TImagesUploaderRemoteItem } from "@/shared/ui/images-uploader/ImagesUploader";
import type { TAddRestaurantFormData, TCreateRestaurantPayloadSchema, TUpdateRestaurantPayloadSchema } from './restaurant.validators';
import { Prisma } from "@/generated/prisma";
import type { Cuisine } from "@/generated/prisma";

// Actual Types

export interface IRestaurantScheduleItem {
    days: string;
    from: string;
    to: string;
}

export interface IRestaurantMenuItem {
    title: string;
    url: string;
}

export interface IRestaurantCardData {
    id: string;
    slug: string;
    name: string;
    shortDescription?: string;
    image: string;
    cuisines?: string[];
    bill?: number;
    rating?: number;
}

export interface IRestaurantSearchResult {
    id: string;
    slug: string;
    name: string;
    address: string;
}

export interface IRestaurantCardContent {
    rating?: number;
    description?: string;
    bill?: number;
    cousines?: string;
}

export interface IRestaurantTabsData {
    id: string;
    name: string;
    address: string;
    description: TEditorContent | null;
    menus: IRestaurantMenuItem[];
    latitude: number | null;
    longitude: number | null;
}

export interface IEditRestaurantFormData extends TAddRestaurantFormData {
    id: string;
    slug: string;
    description: TEditorContent | undefined;
    mainImage: TSingleImageUploaderRemoteItem;
    images: TImagesUploaderRemoteItem[];
}


export interface ICreateRestaurantPayload extends Omit<TCreateRestaurantPayloadSchema, "description" | "workingHours" | "menus" | "cuisines" | "gallery"> {
    id: string;
    slug: string;
    description: Prisma.InputJsonValue;
    workingHours: Prisma.InputJsonValue;
    menus: Prisma.InputJsonValue;
    mainImageId: string;
    images: {
        create: {
            mediaId: string;
            sortOrder: number;
        }[],
    };
    cuisines: {
        create: {
            cuisineId: string,
        }[],
    };
}

export interface IUpdateRestaurantReadyData {
    id: string;
    payload: TUpdateRestaurantPayloadSchema;
    mainImage?: Buffer;
    galleryImages: {
        imageId: string;
        sortOrder: number;
        buffer: Buffer;
    }[];
}

export interface IUpdateRestaurantRepositoryData {
    name: string;
    shortDescription: string;
    description: Prisma.InputJsonValue;
    address: string;
    averageBill: number | null;
    workingHours: Prisma.InputJsonValue;
    menus: Prisma.InputJsonValue;
    phone: string | null;
    city: string;
    latitude: number | null;
    longitude: number | null;
    mainImageId?: string;
    images: {
        deleteMany: Record<string, never>;
        create: {
            mediaId: string;
            sortOrder: number;
        }[];
    }
    cuisines: {
        deleteMany: Record<string, never>;
        create: {
            cuisineId: string;
        }[];
    };
}

export type TCuisineOption = Pick<Cuisine, "id" | "name">