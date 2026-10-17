export interface ICreateUserRepoData {
    username: string;
    name: string;
    email: string;
    surname: string | null;
    passwordHash: string;
}

export interface IFavoriteRestaurantDTO {
    restaurantId: string;
}