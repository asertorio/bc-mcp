import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { buildingConnectedClient } from "../buildingconnected/client.js";
import { toolError, toolResult } from "./shared.js";

// Docs:
// https://aps.autodesk.com/en/docs/buildingconnected/v2/reference/http/buildingconnected-invites-GET/
export function registerInviteTools(server: McpServer): void {
    server.registerTool(
        "list_invites",
        {
            title: "List invites",
            description:
                "List bid-package invites the user has access to. By default only invites sent by the user's company; set includeExternal=true (with one of the supported filters) to include external. Scope: data:read.",
            inputSchema: {
                cursor: z.string().optional().describe("cursorState token."),
                limit: z.number().int().min(1).max(100).optional(),
                projectId: z.string().optional(),
                bidPackageId: z.string().optional(),
                currentAccLinkedProjectId: z.string().optional(),
                bidderCompanyId: z
                    .array(z.string())
                    .optional()
                    .describe(
                        "One or more bidder company IDs; sent as a comma-separated filter.",
                    ),
                updatedAt: z
                    .string()
                    .optional()
                    .describe(
                        "ISO-8601 datetime or range (e.g. '2024-01-01T00:00:00.000Z..').",
                    ),
                state: z
                    .array(z.string())
                    .optional()
                    .describe("Filter by invite state."),
                projectName: z
                    .string()
                    .optional()
                    .describe(
                        "Regex search on project name. Requires bidderCompanyId; cannot be combined with projectId.",
                    ),
                includeExternal: z
                    .boolean()
                    .optional()
                    .describe(
                        "Include invites from external companies (requires one of projectId, bidPackageId, or currentAccLinkedProjectId).",
                    ),
                includeTotalResults: z
                    .boolean()
                    .optional()
                    .describe(
                        "Include totalResults in the pagination object. Slower for large result sets.",
                    ),
            },
            annotations: { readOnlyHint: true },
        },
        async ({
            cursor,
            limit,
            projectId,
            bidPackageId,
            currentAccLinkedProjectId,
            bidderCompanyId,
            updatedAt,
            state,
            projectName,
            includeExternal,
            includeTotalResults,
        }) => {
            try {
                const data = await buildingConnectedClient.listInvites({
                    cursorState: cursor,
                    limit,
                    "filter[projectId]": projectId,
                    "filter[bidPackageId]": bidPackageId,
                    "filter[currentAccLinkedProjectId]":
                        currentAccLinkedProjectId,
                    "filter[bidderCompanyId]": bidderCompanyId,
                    "filter[updatedAt]": updatedAt,
                    "filter[state]": state,
                    "filter[projectName]": projectName,
                    includeExternal,
                    includeTotalResults,
                });
                return toolResult(data);
            } catch (err) {
                return toolError(err);
            }
        },
    );
}
