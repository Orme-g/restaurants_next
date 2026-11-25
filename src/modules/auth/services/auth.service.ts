import "server-only";

import * as userRepo from '../../users/repositories/user.repo';
import * as userService from '../../users/services/user.service'
import * as authRepo from '../repositories/auth.repo';
import { generateSessionToken, hashSessionToken } from "../lib/session-token";
import type { TLoginData, TRegisterData } from "../models/auth.validators";
import type { TAdminAccessResult } from "../models/auth.types";
import bcrypt from 'bcrypt';

const DAY_MS = 24 * 60 * 60 * 1000;
const SESSION_IDLE_LIFETIME_MS = 30 * DAY_MS;
const SESSION_ABSOLUTE_LIFETIME_MS = 90 * DAY_MS;
const ACTIVITY_UPDATE_INTERVAL_MS = DAY_MS;

export async function createUserSession(userId: string) {
    const token = generateSessionToken();
    const tokenHash = hashSessionToken(token);
    const now = new Date();

    const expiresAt = new Date(now.getTime() + SESSION_IDLE_LIFETIME_MS);

    const cookieExpiresAt = new Date(now.getTime() + SESSION_ABSOLUTE_LIFETIME_MS);

    await authRepo.createSession(userId, tokenHash, expiresAt);
    
    return {
        token,
        cookieExpiresAt,
    };
}

export async function validateSessionToken(token: string){
    const tokenHash = hashSessionToken(token);
    const session = await authRepo.getSessionByTokenHash(tokenHash);
    if (!session) {
        return null;
    }
    const now = new Date();

    const absoluteExpiresAt = new Date(
        session.createdAt.getTime() + SESSION_ABSOLUTE_LIFETIME_MS
    );

    const isExpired = session.expiresAt <= now || absoluteExpiresAt <= now;

    if (isExpired) {
        await authRepo.deleteSession(tokenHash);
        return null;
    }

    const shouldUpdate = now.getTime() - session.lastUsedAt.getTime() >= ACTIVITY_UPDATE_INTERVAL_MS;

    if (shouldUpdate) {
        const nextExpiresAt = new Date(Math.min(now.getTime() + SESSION_IDLE_LIFETIME_MS, absoluteExpiresAt.getTime()));
        const result = await authRepo.updateSession(session.id, nextExpiresAt, now);
        if (result.count === 0) {
            return null;
        }
    }

    return session.userId;

}

export async function checkAdminAccess(token?: string): Promise<TAdminAccessResult> {
    if (!token) {
        return {status: 'unauthorized'};
    }

    const userId = await validateSessionToken(token);

    if (!userId) {
        return {status: 'unauthorized'};
    }

    const user = await userService.getAuthUserById(userId);

    if (!user || user.role !== 'ADMIN') {
        return {status: 'forbidden'};
    }

    return { status: 'allowed', userId };
}

export async function invalidateSession(token: string) {
    const tokenHash = hashSessionToken(token);
    await authRepo.deleteSession(tokenHash);
}

export async function invalidateAllUserSessions(userId: string) {
    await authRepo.deleteUserSessions(userId);
}

export async function loginUser(data: TLoginData) {
    const result = await userRepo.findUserCredentialsByUsername(data.username);
    if (!result) {
        return null;
    }
    const isPasswordValid = await bcrypt.compare(
        data.password,
        result.passwordHash
    );
    if (!isPasswordValid) {
        return null;
    }
    const userData = await userService.getAuthUserById(result.id);
    if (!userData) {
        throw new Error("Пользователь не найден");
    }
    const session = await createUserSession(result.id);
    return {
        session, 
        userData,
    };
}

export async function registerUser(data: TRegisterData) {
    const passwordHash = await bcrypt.hash(data.password, 12);
    const user = await userRepo.createUser({
        username: data.username,
        name: data.name,
        email: data.email,
        surname: data.surname || null,
        passwordHash,
    });
    return user;
}