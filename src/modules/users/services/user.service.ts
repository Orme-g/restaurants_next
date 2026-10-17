import "server-only";

import * as userRepo from '../repositories/user.repo';

// Types
import type { IAuthUserDTO } from "@/modules/auth/models/auth.dto";
import type { IFavoriteRestaurantDTO } from "../models/user.types";

export async function getAuthUserById(id: string): Promise<IAuthUserDTO | null> {
    return await userRepo.findAuthUserById(id);
};

export async function getUserFavoriteRestaurantsIds(userId: string): Promise<string[]> {
    const result = await userRepo.findFavoriteRestaurantsIds(userId);
    return result.map((item) => item.restaurantId);
}

export async function addFavoriteRestaurant(userId: string, restaurantId: string): Promise<IFavoriteRestaurantDTO> {
    return await userRepo.addFavoriteRestaurant(userId, restaurantId);
}

export async function removeFavoriteRestaurant(userId: string, restaurantId: string): Promise<IFavoriteRestaurantDTO> {
    await userRepo.removeFavoriteRestaurant(userId, restaurantId);
    return {restaurantId};
}