export type TApiErrorCode = 
    | "INVALID_JSON"
    | "VALIDATION_ERROR"
    | "UNAUTHORIZED"
    | "FORBIDDEN"
    | "REVIEW_EXISTS"
    | "USER_EXISTS"
    | "INTERNAL_ERROR"
    | "NOT_FOUND"
    | "CONFLICT"
    | "DATA_STALE";


export type TFieldErrors = Record<string, string[] | undefined>;

export interface IApiErrorData {
    code: TApiErrorCode;
    message: string;
    fieldErrors?: TFieldErrors;
}

export interface IApiErrorOptions {
    code: TApiErrorCode;
    message: string;
    statusCode: number;
    fieldErrors?: TFieldErrors;
}

export interface IApiErrorResponse {
    error: IApiErrorData;
}