import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { buildingConnectedClient } from "../buildingconnected/client.js";
import { toolError, toolResult } from "./shared.js";

// Endpoints:
//   list_invites -> GET /invites
// Docs:
// https://aps.autodesk.com/en/docs/buildingconnected/v2/reference/http/buildingconnected-invites-GET/
export function registerInviteTools(server: McpServer): void {
    server.registerTool(
        "list_invites",
        {
            title: "List invites",
            description: "List invites. Maps to GET /invites.",
            inputSchema: {
                limit: z.number().int().min(1).max(100).optional(),
                offset: z.number().int().min(0).optional(),
            },
            annotations: { readOnlyHint: true },
        },
        async ({ limit, offset }) => {
            try {
                const data = await buildingConnectedClient.listInvites({
                    limit,
                    offset,
                });
                return toolResult(data);
            } catch (err) {
                return toolError(err);
            }
        },
    );
}
