import type {  IAddRestaurantPayload, IEditRestaurantPayload } from "./restaurant.types";


export interface ICreateGalleryImageDTO {
    kind: "local";
    imageId: string;
    sortOrder: number;
}

export type TUpdateMainImageDTO = 
    { kind: 'remote', mediaId: string }   
    |   
    { kind: 'local' };

export type TUpdateGalleryImageDTO = 
    { kind: 'remote', mediaId: string, sortOrder: number } 
    | 
    { kind: 'local', imageId: string, sortOrder: number };

export interface IAddRestaurantDTO {
    payload: IAddRestaurantPayload;
    mainImage: Buffer;
    galleryImages: {
        buffer: Buffer;
        imageId: string;
        sortOrder: number;
    }[];
}

export interface IEditRestaurantDTO {
    payload: IEditRestaurantPayload;
    mainImage?: Buffer;
    galleryImages: {
        buffer: Buffer;
        imageId: string;
        sortOrder: number;
    }[];
}
