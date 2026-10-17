import "server-only";

import type { TApiErrorCode, TFieldErrors } from "./appError.types";

interface IAppErrorOptions {
    code: TApiErrorCode;
    statusCode: number;
    message: string;
    fieldErrors?: TFieldErrors;
    cause?: unknown;
}

export class AppError extends Error {
    readonly code: TApiErrorCode;
    readonly statusCode: number;
    readonly fieldErrors?: TFieldErrors;
    constructor({
        code,
        statusCode,
        message,
        fieldErrors,
        cause,
    }: IAppErrorOptions) {
        super(message, {cause});
        this.name = 'AppError';
        this.code = code;
        this.statusCode = statusCode;
        this.fieldErrors = fieldErrors;
    }
}