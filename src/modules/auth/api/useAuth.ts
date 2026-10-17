import { baseFetch } from "@/core/api/baseFetch";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/shared/store/auth.store";

// Types
import { TLoginData, TRegisterData } from "@/modules/auth/models/auth.validators";
import type { IAuthUserDTO } from "@/modules/auth/models/auth.dto";
import type { AppClientError } from "@/core/error/appClientError";

export function useLogin() {
    const loginUser = useAuthStore((state) => state.loginUser);
    return useMutation<IAuthUserDTO, Error, TLoginData>({
        mutationFn: (loginData: TLoginData) =>
            baseFetch<IAuthUserDTO>("/api/auth/login", {
                method: "POST",
                body: JSON.stringify(loginData),
            }),
        onSuccess: (userData) => {
            loginUser(userData);
        },
    });
}

export function useLogout() {
    const queryClient = useQueryClient();
    const logoutUser = useAuthStore((state) => state.logoutUser);
    return useMutation<{message: string}, AppClientError, void>({
        mutationFn: () => baseFetch("/api/auth/logout", { method: "POST" }),
        onSuccess: () => {
            logoutUser();
            queryClient.removeQueries();
        },
    });
}

export function useRegister() {
    return useMutation({
        mutationFn: (data: TRegisterData) =>
            baseFetch<{ message: string }>("/api/auth/register", {
                method: "POST",
                body: JSON.stringify(data),
            }),
    });
}