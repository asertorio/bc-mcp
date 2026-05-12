import { getApsAccessToken } from "../auth.js";

const BASE_URL =
    process.env.BUILDINGCONNECTED_BASE_URL ??
    "https://developer.api.autodesk.com/construction/buildingconnected/v2";

export class BuildingConnectedError extends Error {
    constructor(
        public readonly status: number,
        public readonly body: unknown,
        public readonly path: string,
        public readonly method: string,
    ) {
        super(
            `BuildingConnected ${method} ${path} failed: ${status} ${
                typeof body === "string" ? body : JSON.stringify(body)
            }`,
        );
        this.name = "BuildingConnectedError";
    }
}

type QueryValue = string | number | boolean | undefined | null;
export type QueryParams = Record<string, QueryValue | QueryValue[]>;

function buildQueryString(params?: QueryParams): string {
    if (!params) return "";
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
        if (value === undefined || value === null) continue;
        if (Array.isArray(value)) {
            const joined = value
                .filter((item) => item !== undefined && item !== null)
                .map(String)
                .join(",");
            if (joined) search.set(key, joined);
        } else {
            search.set(key, String(value));
        }
    }
    const qs = search.toString();
    return qs ? `?${qs}` : "";
}

function safeJsonParse(text: string): unknown {
    try {
        return JSON.parse(text);
    } catch {
        return text;
    }
}

async function request<T>(
    path: string,
    init: RequestInit & { method?: string } = {},
): Promise<T> {
    const token = await getApsAccessToken();
    const url = `${BASE_URL}${path}`;
    const headers = new Headers(init.headers);
    headers.set("Authorization", `Bearer ${token}`);
    headers.set("Accept", "application/json");
    if (init.body && !headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
    }

    const res = await fetch(url, { ...init, headers });
    const text = await res.text();
    const data = text ? safeJsonParse(text) : null;

    if (!res.ok) {
        throw new BuildingConnectedError(
            res.status,
            data ?? text,
            path,
            init.method ?? "GET",
        );
    }
    return data as T;
}

// Method surface covers the v2 endpoints the user asked for. Reference docs:
// https://aps.autodesk.com/en/docs/buildingconnected/v2/reference/http/buildingconnected-bid-packages-GET/
export const buildingConnectedClient = {
    listBidPackages(params?: QueryParams) {
        return request<unknown>(`/bid-packages${buildQueryString(params)}`);
    },
    getBidPackage(bidPackageId: string) {
        return request<unknown>(
            `/bid-packages/${encodeURIComponent(bidPackageId)}`,
        );
    },
    listBids(params?: QueryParams) {
        return request<unknown>(`/bids${buildQueryString(params)}`);
    },
    getBid(bidId: string) {
        return request<unknown>(`/bids/${encodeURIComponent(bidId)}`);
    },
    getBidAttachment(bidId: string, attachmentId: string) {
        return request<unknown>(
            `/bids/${encodeURIComponent(bidId)}/attachments/${encodeURIComponent(attachmentId)}`,
        );
    },
    getBidLineItems(bidId: string, params?: QueryParams) {
        return request<unknown>(
            `/bids/${encodeURIComponent(bidId)}/line-items${buildQueryString(params)}`,
        );
    },
    getBidPlugs(bidId: string, params?: QueryParams) {
        return request<unknown>(
            `/bids/${encodeURIComponent(bidId)}/plugs${buildQueryString(params)}`,
        );
    },
    getContact(contactId: string) {
        return request<unknown>(`/contacts/${encodeURIComponent(contactId)}`);
    },
    listInvites(params?: QueryParams) {
        return request<unknown>(`/invites${buildQueryString(params)}`);
    },
    listInviteNotes(params?: QueryParams) {
        return request<unknown>(`/invite-notes${buildQueryString(params)}`);
    },
    createInviteNote(body: { note: string; inviteId: string }) {
        return request<unknown>(`/invite-notes`, {
            method: "POST",
            body: JSON.stringify(body),
        });
    },
};

export type BuildingConnectedClient = typeof buildingConnectedClient;
