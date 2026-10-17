import "server-only";
import { NextResponse } from "next/server";
import type { IApiErrorOptions, IApiErrorResponse } from "./appError.types";

export function createApiError({code, message, statusCode, fieldErrors}: IApiErrorOptions) {
    const body: IApiErrorResponse = {
        error: {
            code,
            message,
            fieldErrors,
        },
    };
    return NextResponse.json(body, { status: statusCode })
}