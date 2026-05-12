import type { Request, Response, NextFunction } from "express";

const APS_TOKEN_URL =
    process.env.APS_TOKEN_URL ??
    "https://developer.api.autodesk.com/authentication/v2/token";

function requireEnv(name: string): string {
    const value = process.env[name];
    if (!value) {
        throw new Error(`Missing required env var: ${name}`);
    }
    return value;
}

// Layer 1: who is allowed to call this MCP server.
// If MCP_AUTH_TOKEN is set, requests must send `Authorization: Bearer <token>`.
// If it is unset/empty, the endpoint is open — used when the MCP client (e.g.
// ChatGPT connectors) does not support a static bearer. Anyone who learns the
// URL can then call /mcp, so only run open if the upstream APS tokens are
// scoped narrowly and you accept that risk.
export function isAuthDisabled(): boolean {
    return !process.env.MCP_AUTH_TOKEN;
}

export function requireBearerToken(
    req: Request,
    res: Response,
    next: NextFunction,
): void {
    const expected = process.env.MCP_AUTH_TOKEN;
    if (!expected) {
        next();
        return;
    }
    const header = req.header("authorization") ?? "";
    if (header !== `Bearer ${expected}`) {
        res.status(401).json({ error: "unauthorized" });
        return;
    }
    next();
}

// Layer 2: server <-> APS auth.
// Uses a 3LO refresh token (the user has already consented once) to obtain
// access tokens on demand. APS rotates the refresh token on each call;
// we hold the rotated value in memory so the process can keep refreshing.
type TokenCache = {
    accessToken: string;
    refreshToken: string;
    expiresAt: number; // unix seconds
};

let cache: TokenCache | null = null;

interface ApsTokenResponse {
    access_token: string;
    expires_in: number;
    refresh_token?: string;
    token_type: string;
    scope?: string;
}

export async function getApsAccessToken(): Promise<string> {
    const now = Math.floor(Date.now() / 1000);
    if (cache && now < cache.expiresAt - 60) {
        return cache.accessToken;
    }

    const clientId = requireEnv("APS_CLIENT_ID");
    const clientSecret = requireEnv("APS_CLIENT_SECRET");
    const refreshToken = cache?.refreshToken ?? process.env.APS_REFRESH_TOKEN;
    if (!refreshToken) {
        throw new Error(
            "APS_REFRESH_TOKEN env var is required for the initial refresh. " +
                "If the in-memory rotated token has been lost (e.g. process restart), " +
                "you may need to re-run the 3LO flow and update the env var.",
        );
    }

    const body = new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: refreshToken,
    });
    const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

    const res = await fetch(APS_TOKEN_URL, {
        method: "POST",
        headers: {
            Authorization: `Basic ${basic}`,
            "Content-Type": "application/x-www-form-urlencoded",
            Accept: "application/json",
        },
        body,
    });

    if (!res.ok) {
        const text = await res.text();
        throw new Error(`APS token refresh failed: ${res.status} ${text}`);
    }

    const data = (await res.json()) as ApsTokenResponse;
    cache = {
        accessToken: data.access_token,
        refreshToken: data.refresh_token ?? refreshToken,
        expiresAt: now + data.expires_in,
    };
    return cache.accessToken;
}
