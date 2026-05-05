export type TRestaurantSortCriteria = "expensive" | "cheap" | "best";

import type { TRestaurantSchema } from "./restaurant.schema";
export type TRestaurant = TRestaurantSchema & { _id: string };
export interface IContent {
    rating?: number;
    description?: string;
    bill?: number;
    cousines?: string;
}

export interface IRestaurantSearchResult {
    name: string;
    _id: string;
}
