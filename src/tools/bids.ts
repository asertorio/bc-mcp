import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { buildingConnectedClient } from "../buildingconnected/client.js";
import { toolError, toolResult } from "./shared.js";

// Endpoints:
//   list_bids            -> GET /bids
//   get_bid              -> GET /bids/{bidId}
//   get_bid_attachment   -> GET /bids/{bidId}/attachments/{attachmentId}
//   list_bid_line_items  -> GET /bids/{bidId}/line-items
//   list_bid_plugs       -> GET /bids/{bidId}/plugs
// Docs:
// https://aps.autodesk.com/en/docs/buildingconnected/v2/reference/http/buildingconnected-bids-GET/
export function registerBidTools(server: McpServer): void {
    server.registerTool(
        "list_bids",
        {
            title: "List bids",
            description: "List bids. Maps to GET /bids.",
            inputSchema: {
                limit: z.number().int().min(1).max(100).optional(),
                offset: z.number().int().min(0).optional(),
            },
            annotations: { readOnlyHint: true },
        },
        async ({ limit, offset }) => {
            try {
                const data = await buildingConnectedClient.listBids({
                    limit,
                    offset,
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
            description: "Retrieve a bid by id. Maps to GET /bids/{bidId}.",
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
                "Retrieve a single attachment on a bid. Maps to GET /bids/{bidId}/attachments/{attachmentId}.",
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
                "List the line items of a bid. Maps to GET /bids/{bidId}/line-items.",
            inputSchema: {
                bidId: z.string().min(1).describe("The bid ID."),
                limit: z.number().int().min(1).max(100).optional(),
                offset: z.number().int().min(0).optional(),
            },
            annotations: { readOnlyHint: true },
        },
        async ({ bidId, limit, offset }) => {
            try {
                const data = await buildingConnectedClient.getBidLineItems(
                    bidId,
                    { limit, offset },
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
                "List the plugs (placeholder line items) of a bid. Maps to GET /bids/{bidId}/plugs.",
            inputSchema: {
                bidId: z.string().min(1).describe("The bid ID."),
            },
            annotations: { readOnlyHint: true },
        },
        async ({ bidId }) => {
            try {
                const data = await buildingConnectedClient.getBidPlugs(bidId);
                return toolResult(data);
            } catch (err) {
                return toolError(err);
            }
        },
    );
}
