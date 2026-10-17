import type { UserRole } from "@/generated/prisma";

export interface IAuthUserDTO {
    id: string;
    username: string;
    email: string;
    name: string;
    surname: string | null;
    role: UserRole;
    avatar: {
        bucket: string;
        key: string;
    } | null,
}