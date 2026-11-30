import 'server-only';
import { NextRequest } from 'next/server';
import { checkAdminAccess } from '@/modules/auth/services/auth.service';
import { createApiError } from '@/core/error/createApiError';

export async function requireAdminApi(request: NextRequest) {
    const token = request.cookies.get('session')?.value;
    const access = await checkAdminAccess(token);
    if ( access.status !== 'allowed' ) {
        const message = access.status === 'unauthorized' ? 'Требуется авторизация' : 'Недостаточно прав';
        const status = access.status === 'unauthorized' ? 401 : 403;
        const code = access.status === 'unauthorized' ? "UNAUTHORIZED" : "FORBIDDEN";
        return createApiError({
            code,
            statusCode: status,
            message,
        })
    } else {
        return access;
    }
};