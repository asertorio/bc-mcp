import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { buildingConnectedClient } from "../buildingconnected/client.js";
import { toolError, toolResult } from "./shared.js";

// Docs:
// https://aps.autodesk.com/en/docs/buildingconnected/v2/reference/http/buildingconnected-bid-packages-GET/
// https://aps.autodesk.com/en/docs/buildingconnected/v2/reference/http/buildingconnected-bid-packages-:bidPackageId-GET/
export function registerBidPackageTools(server: McpServer): void {
    server.registerTool(
        "list_bid_packages",
        {
            title: "List bid packages",
            description:
                "List bid packages the requesting user has access to. By default only bid packages owned by the user's company are returned; set includeExternal=true (with projectId or currentAccLinkedProjectId) to also include external ones. Scope: data:read.",
            inputSchema: {
                cursor: z
                    .string()
                    .optional()
                    .describe(
                        "Opaque cursor token (cursorState) for the next page; omit on first call.",
                    ),
                limit: z
                    .number()
                    .int()
                    .min(1)
                    .max(100)
                    .optional()
                    .describe("Max records per page (default 100)."),
                projectId: z
                    .string()
                    .optional()
                    .describe("Filter to a specific BuildingConnected project ID."),
                currentAccLinkedProjectId: z
                    .string()
                    .optional()
                    .describe(
                        "Filter to BC projects linked to this Forma (ACC) project ID.",
                    ),
                state: z
                    .array(z.string())
                    .optional()
                    .describe(
                        "Filter by bid-package state (e.g. DRAFT, PUBLISHED, PUBLISHING, DUPLICATING).",
                    ),
                updatedAt: z
                    .string()
                    .optional()
                    .describe(
                        "ISO-8601 datetime or range, e.g. '2024-01-01T00:00:00.000Z..' for everything updated since that date.",
                    ),
                includeExternal: z
                    .boolean()
                    .optional()
                    .describe(
                        "Include bid packages from external companies (requires projectId or currentAccLinkedProjectId).",
                    ),
            },
            annotations: { readOnlyHint: true },
        },
        async ({
            cursor,
            limit,
            projectId,
            currentAccLinkedProjectId,
            state,
            updatedAt,
            includeExternal,
        }) => {
            try {
                const data = await buildingConnectedClient.listBidPackages({
                    cursorState: cursor,
                    limit,
                    "filter[projectId]": projectId,
                    "filter[currentAccLinkedProjectId]":
                        currentAccLinkedProjectId,
                    "filter[state]": state,
                    "filter[updatedAt]": updatedAt,
                    includeExternal,
                });
                return toolResult(data);
            } catch (err) {
                return toolError(err);
            }
        },
    );

    server.registerTool(
        "get_bid_package",
        {
            title: "Get bid package",
            description:
                "Retrieve a bid package by ID. Maps to GET /bid-packages/{bidPackageId}. Scope: data:read.",
            inputSchema: {
                bidPackageId: z
                    .string()
                    .min(1)
                    .describe("The bid package ID."),
            },
            annotations: { readOnlyHint: true },
        },
        async ({ bidPackageId }) => {
            try {
                const data =
                    await buildingConnectedClient.getBidPackage(bidPackageId);
                return toolResult(data);
            } catch (err) {
                return toolError(err);
            }
        },
    );
}
