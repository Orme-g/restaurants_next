import { ICreateGalleryImageDTO } from "./restaurant.dto";
import type { OutputData } from "@editorjs/editorjs";
import type { TSingleImageUploaderRemoteItem } from "@/shared/ui/single-image-uploader/SingleImageUploader";
import type { TImagesUploaderRemoteItem } from "@/shared/ui/images-uploader/ImagesUploader";
import type { TUpdateMainImageDTO, TUpdateGalleryImageDTO } from "./restaurant.dto";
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
    description: OutputData | null;
    menus: IRestaurantMenuItem[];
    latitude: number | null;
    longitude: number | null;
}

export interface IAddRestaurantFormData {
    name: string;
    shortDescription: string;
    address: string;
    averageBill?: number;
    phone?: string;
    city: string;
    latitude?: number;
    longitude?: number;
    cuisines: string[];
    workingHours: IRestaurantScheduleItem[];
    menus: IRestaurantMenuItem[];
}

export interface IEditRestaurantFormData extends IAddRestaurantFormData {
    id: string;
    slug: string;
    description: OutputData | undefined;
    mainImage: TSingleImageUploaderRemoteItem;
    images: TImagesUploaderRemoteItem[];
}


export interface ICreateRestaurantPayload extends Omit<IAddRestaurantPayload, "description" | "workingHours" | "menus"> {
    id: string;
    slug: string;
    description: Prisma.InputJsonValue;
    workingHours: Prisma.InputJsonValue;
    menus: Prisma.InputJsonValue;
    mainImageId: string;
}

export interface IAddRestaurantPayload extends IAddRestaurantFormData {
    description: OutputData;
    gallery: ICreateGalleryImageDTO[];
}


export interface IEditRestaurantPayload extends IAddRestaurantFormData {
    description: OutputData;
    mainImage: TUpdateMainImageDTO;
    gallery: TUpdateGalleryImageDTO[];
}

export interface IUpdateRestaurantReadyData {
    id: string;
    payload: IEditRestaurantPayload;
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
}

export type TCuisineOption = Pick<Cuisine, "id" | "name">