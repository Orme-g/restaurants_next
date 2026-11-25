export const flattenErrors = (error: unknown): string[] => {
    if (!error || typeof error !== 'object') {
        return [];
    }
    if ('message' in error && typeof error.message === 'string') {
        return [error.message];
    }
    return Object.values(error).flatMap(flattenErrors);
};