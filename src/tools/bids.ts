import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { buildingConnectedClient } from "../buildingconnected/client.js";
import { toolError, toolResult } from "./shared.js";

// Docs:
// https://aps.autodesk.com/en/docs/buildingconnected/v2/reference/http/buildingconnected-bids-GET/
// https://aps.autodesk.com/en/docs/buildingconnected/v2/reference/http/buildingconnected-bids-:bidId-GET/
// https://aps.autodesk.com/en/docs/buildingconnected/v2/reference/http/buildingconnected-bids-:bidId-attachments-:attachmentId-GET/
// https://aps.autodesk.com/en/docs/buildingconnected/v2/reference/http/buildingconnected-bids-:bidId-line-items-GET/
// https://aps.autodesk.com/en/docs/buildingconnected/v2/reference/http/buildingconnected-bids-:bidId-plugs-GET/
export function registerBidTools(server: McpServer): void {
    server.registerTool(
        "list_bids",
        {
            title: "List bids",
            description:
                "List bids the user has access to. By default only bids received by the user's company; set includeExternal=true (with one of the supported filters) to also include external. Scope: data:read.",
            inputSchema: {
                cursor: z.string().optional().describe("cursorState token."),
                limit: z.number().int().min(1).max(100).optional(),
                projectId: z.string().optional(),
                bidPackageId: z.string().optional(),
                inviteId: z.string().optional(),
                currentAccLinkedProjectId: z.string().optional(),
                bidderCompanyId: z.string().optional(),
                updatedAt: z
                    .string()
                    .optional()
                    .describe(
                        "ISO-8601 datetime or range (e.g. '2024-01-01T00:00:00.000Z..').",
                    ),
                onlyLatestRevision: z
                    .boolean()
                    .optional()
                    .describe(
                        "If true, only return the latest revision per invited company.",
                    ),
                includeExternal: z
                    .boolean()
                    .optional()
                    .describe(
                        "Include bids from external companies (requires one of projectId, bidPackageId, inviteId, or currentAccLinkedProjectId).",
                    ),
            },
            annotations: { readOnlyHint: true },
        },
        async ({
            cursor,
            limit,
            projectId,
            bidPackageId,
            inviteId,
            currentAccLinkedProjectId,
            bidderCompanyId,
            updatedAt,
            onlyLatestRevision,
            includeExternal,
        }) => {
            try {
                const data = await buildingConnectedClient.listBids({
                    cursorState: cursor,
                    limit,
                    "filter[projectId]": projectId,
                    "filter[bidPackageId]": bidPackageId,
                    "filter[inviteId]": inviteId,
                    "filter[currentAccLinkedProjectId]":
                        currentAccLinkedProjectId,
                    "filter[bidderCompanyId]": bidderCompanyId,
                    "filter[updatedAt]": updatedAt,
                    onlyLatestRevision,
                    includeExternal,
                });
                return toolResult(data);
            } catch (err) {
                return toolError(err);
            }
        },
    );

    server.registerTool(
        "get_bid",
        {
            title: "Get bid",
            description:
                "Retrieve a bid by ID. Maps to GET /bids/{bidId}. Scope: data:read.",
            inputSchema: {
                bidId: z.string().min(1).describe("The bid ID."),
            },
            annotations: { readOnlyHint: true },
        },
        async ({ bidId }) => {
            try {
                const data = await buildingConnectedClient.getBid(bidId);
                return toolResult(data);
            } catch (err) {
                return toolError(err);
            }
        },
    );

    server.registerTool(
        "get_bid_attachment",
        {
            title: "Get bid attachment",
            description:
                "Get an attachment on a bid. Returns id, name, and a short-lived signedUrl (expires after 2 minutes). Maps to GET /bids/{bidId}/attachments/{attachmentId}. Scope: data:read.",
            inputSchema: {
                bidId: z.string().min(1).describe("The bid ID."),
                attachmentId: z
                    .string()
                    .min(1)
                    .describe("The attachment ID."),
            },
            annotations: { readOnlyHint: true },
        },
        async ({ bidId, attachmentId }) => {
            try {
                const data = await buildingConnectedClient.getBidAttachment(
                    bidId,
                    attachmentId,
                );
                return toolResult(data);
            } catch (err) {
                return toolError(err);
            }
        },
    );

    server.registerTool(
        "list_bid_line_items",
        {
            title: "List bid line items",
            description:
                "List the line items of a bid (paginated). Maps to GET /bids/{bidId}/line-items. Scope: data:read.",
            inputSchema: {
                bidId: z.string().min(1).describe("The bid ID."),
                cursor: z.string().optional().describe("cursorState token."),
                limit: z.number().int().min(1).max(100).optional(),
            },
            annotations: { readOnlyHint: true },
        },
        async ({ bidId, cursor, limit }) => {
            try {
                const data = await buildingConnectedClient.getBidLineItems(
                    bidId,
                    { cursorState: cursor, limit },
                );
                return toolResult(data);
            } catch (err) {
                return toolError(err);
            }
        },
    );

    server.registerTool(
        "list_bid_plugs",
        {
            title: "List bid plugs",
            description:
                "List the plugs (bid-levelling adjustments) of a bid. Paginated. Maps to GET /bids/{bidId}/plugs. Scope: data:read.",
            inputSchema: {
                bidId: z.string().min(1).describe("The bid ID."),
                cursor: z.string().optional().describe("cursorState token."),
                limit: z.number().int().min(1).max(100).optional(),
            },
            annotations: { readOnlyHint: true },
        },
        async ({ bidId, cursor, limit }) => {
            try {
                const data = await buildingConnectedClient.getBidPlugs(bidId, {
                    cursorState: cursor,
                    limit,
                });
                return toolResult(data);
            } catch (err) {
                return toolError(err);
            }
        },
    );
}
