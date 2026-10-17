import React from "react";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { validateSessionToken } from "@/modules/auth/services/auth.service";
import { getAuthUserById } from "@/modules/users/services/user.service";

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const cookieStore = await cookies();
    const token = cookieStore.get('session')?.value;
    if (!token) {
        redirect('/login');
    }
    const userId = await validateSessionToken(token);
    if (!userId) {
        redirect('/login');
    }
    const user = await getAuthUserById(userId);

    if (!user || user.role !== 'ADMIN') {
        redirect('/');
    }

    return children;

}