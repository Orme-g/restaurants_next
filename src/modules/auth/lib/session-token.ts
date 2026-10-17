import "server-only";

import { createHash, randomBytes } from "node:crypto";

export const generateSessionToken = (): string => {
    return randomBytes(32).toString('base64url');
};

export const hashSessionToken = (token: string): string => {
    return createHash("sha256").update(token).digest("hex");
};