import { AppClientError } from "../error/appClientError";
import { IApiErrorResponse, IApiErrorData } from "../error/appError.types";
export async function baseFetch<T>(url: string, options?: RequestInit): Promise<T> {
    const headers = new Headers(options?.headers);
    if (!(options?.body instanceof FormData)) {
        headers.set("Content-Type", "application/json");
    }
    const response = await fetch(url, {
        ...options,
        credentials: "include",
        headers,
    });
    if (!response.ok) {
        const responseError: IApiErrorResponse = await response.json().catch(() => null);
        const errorData: IApiErrorData = responseError?.error ?? {
            code: "INTERNAL_ERROR",
            message: `Ошибка запроса: ${response.status}`,
        }
        throw new AppClientError(response.status, errorData);
    }
    return response.json();
}
