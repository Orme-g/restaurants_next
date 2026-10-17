"use client";

import React, { useEffect } from "react";
import { useAuthStore } from "@/shared/store/auth.store";
import { baseFetch } from "@/core/api/baseFetch";
import type { IAuthUserDTO } from "@/modules/auth/models/auth.dto";

interface IAuthProviderProps {
    children: React.ReactNode;
}
const AuthProvider: React.FC<IAuthProviderProps> = ({ children }) => {
    const { loginUser, logoutUser } = useAuthStore();
    useEffect(() => {
        baseFetch<IAuthUserDTO | null>("/api/auth/me")
            .then((data) => {
                if (data) {
                    loginUser(data);
                } else {
                    logoutUser();
                }
            })
            .catch(() => logoutUser());
        // eslint-disable-next-line
    }, []);
    return <>{children}</>;
};
export default AuthProvider;
