import { create } from "zustand";
import type { IAuthUserDTO } from "@/modules/auth/models/auth.dto";

interface IAuthState {
    isAuth: boolean | null;
    userData: IAuthUserDTO | null;
    loginUser: (data: IAuthUserDTO) => void;
    logoutUser: () => void;
}

export const useAuthStore = create<IAuthState>()(
    (set) => ({
        isAuth: null,
        userData: null,
        loginUser: (data) => set({ userData: data, isAuth: true }),
        logoutUser: () => set({ userData: null, isAuth: false }),
    })
);
