"use client";
import React from "react";

// UI
import { IconHeart } from "@/shared/icons/IconHeart";
import { Spinner } from "@/shared/ui/spinner/Spinner";
// Hooks
import { 
    useGetFavoriteRestaurantsIds,  
    useAddFavoriteRestaurant, 
    useRemoveFavoriteRestaurant 
        } from "../../api/useFavorite";
import { useAuthStore } from "@/shared/store/auth.store";
import { useSnackbar } from "@/shared/store/snackbar.store";



import styles from "./FavoriteButton.module.scss";

interface IFavouriteButtonProps {
    restaurantId: string;
}

export const FavoriteButton: React.FC<IFavouriteButtonProps> = ({restaurantId}) => {
    const isAuth = useAuthStore((state) => state.isAuth);
    const callSnackbar = useSnackbar((state) => state.callSnackbar);
    const {data: favoriteRestaurantsIds = [], isLoading, isError} = useGetFavoriteRestaurantsIds();
    const {mutateAsync: addFavorite, isPending: isAddPending}  = useAddFavoriteRestaurant();
    const {mutateAsync: removeFavorite, isPending: isRemovePending} = useRemoveFavoriteRestaurant();

    if (!isAuth || isError) {
        return null;
    }
    const isFavourite = favoriteRestaurantsIds.includes(restaurantId);
    const isUpdating = isAddPending || isRemovePending;

    const handleToggleFavorite = () => {
        if (isUpdating) {
            return;
        }
        if (isFavourite) {
            removeFavorite(restaurantId)
            .then(() => {
                callSnackbar({text: 'Ресторан удалён из избранного', type: 'info'});
            })
            .catch(() => {
                callSnackbar({text: 'Ошибка удаления ресторана из избранного', type: 'error'});
            })
        } else {
            addFavorite(restaurantId)
            .then(() => {
                callSnackbar({text: 'Ресторан добавлен в избранное', type: 'success'});
            })
            .catch(() => {
                callSnackbar({text: 'Ошибка добавления ресторана в избранное', type: 'error'});
            })
        }
    };

    return (
        <button 
        className={styles["favourite__button"]} 
        onClick={handleToggleFavorite}
        type="button"
        disabled={isLoading || isUpdating}
        > 
        { isLoading || isUpdating 
            ? 
        <Spinner /> 
            : 
        <IconHeart fill={isFavourite ? '#89bf52' : 'none'}/> }
        </button>
    );
};
