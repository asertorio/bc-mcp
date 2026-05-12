import { BuildingConnectedError } from "../buildingconnected/client.js";

type TextContent = { type: "text"; text: string };

export interface ToolResult {
    [key: string]: unknown;
    structuredContent?: Record<string, unknown>;
    content: TextContent[];
    isError?: boolean;
}

export function toolResult(data: unknown): ToolResult {
    const structured =
        data && typeof data === "object" && !Array.isArray(data)
            ? (data as Record<string, unknown>)
            : { data };
    return {
        structuredContent: structured,
        content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
    };
}

export function toolError(err: unknown): ToolResult {
    let text: string;
    if (err instanceof BuildingConnectedError) {
        const body =
            typeof err.body === "string" ? err.body : JSON.stringify(err.body);
        text = `BuildingConnected ${err.method} ${err.path} -> ${err.status}: ${body}`;
    } else if (err instanceof Error) {
        text = err.message;
    } else {
        text = String(err);
    }
    return {
        isError: true,
        content: [{ type: "text", text }],
    };
}
