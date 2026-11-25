import type { TCreateRestaurantPayloadSchema } from "./restaurant.validators";
import type { IRestaurantSearchResult } from "./restaurant.types";

export interface ICreateRestaurantDTO {
    payload: TCreateRestaurantPayloadSchema;
    mainImage: Buffer;
    galleryImages: {
        buffer: Buffer;
        imageId: string;
        sortOrder: number;
    }[];
}

export interface IRestaurantsListItem {
    id: string;
    name: string;
    address: string;
}

export interface ICreateRestaurantResponseDTO {
    id: string;
    slug: string;
    name: string;
}

export interface IUpdateRestaurantResponseDTO {
    id: string;
    slug: string;
    name: string;
}

export interface IRestaurantSearchResultDTO {
    restaurants: IRestaurantSearchResult[];
    nextCursor: string | null;
}

