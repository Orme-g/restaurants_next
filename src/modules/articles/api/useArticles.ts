import { useMutation } from "@tanstack/react-query";
import { baseFetch } from "@/core/api/baseFetch";

// Types
import type { AppClientError } from "@/core/error/appClientError";
import type { TCreateArticleResponseDTO } from "../models/article.dto";

export function useCreateArticle() {
    return useMutation<TCreateArticleResponseDTO, AppClientError, FormData>({
        mutationFn: (formData) => baseFetch(`/api/admin/articles`, {
            method: 'POST',
            body: formData,
        }),
    });
};