import { IApiErrorData } from "./appError.types";
export class AppClientError extends Error {
    readonly statusCode: number;
    readonly data: IApiErrorData;

    constructor(statusCode: number, data: IApiErrorData) {
        super(data.message);

        this.name = "AppClientError";
        this.statusCode = statusCode;
        this.data = data;
    }
}