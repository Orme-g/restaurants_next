import 'server-only';
import { cache } from 'react';
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { checkAdminAccess } from '@/modules/auth/services/auth.service';

export const requireAdmin = cache(async () => {
    const cookie = await cookies();
    const token = cookie.get('session')?.value;
    const access = await checkAdminAccess(token);
    if (access.status === 'unauthorized') {
        redirect('/login');
    }
    if (access.status === 'forbidden') {
        redirect('/');
    }
});