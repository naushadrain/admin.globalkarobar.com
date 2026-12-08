
import { jwtDecode } from "jwt-decode";

interface JWTPayload {
    id: string;
    email: string;
    exp: number;
    role?: [string];
    [key: string]: unknown;
}

export const isValidToken = (token: string): boolean => {
    try {
        const decoded = jwtDecode<JWTPayload>(token);
        if (!decoded.exp) return false;
        const currentTime = Date.now() / 1000;
        return decoded.exp > currentTime;
    } catch {
        return false;
    }
};

interface TokenPayload {
    id: string;
    exp: number;
    email: string;
    role: string;
    [key: string]: unknown;
}

export function decodeToken(token: string): TokenPayload | null {
    if (!token) return null;
    try {
        return jwtDecode<TokenPayload>(token);
    } catch (error) {
        console.error("Invalid token", error);
        return null;
    }
}

export function getUserRoleFromToken(token: string): [string] | null {
    try {
        const decoded = jwtDecode<JWTPayload>(token);
        return decoded.role || null;
    } catch {
        return null;
    }
}
export function getUserEmailFromToken(token: string): string | null {
    try {
        const decoded = jwtDecode<JWTPayload>(token);
        return decoded.email || null;
    } catch {
        return null;
    }
}
