import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { buildingConnectedClient } from "../buildingconnected/client.js";
import { toolError, toolResult } from "./shared.js";

// Endpoints:
//   list_bid_packages -> GET /bid-packages
//   get_bid_package   -> GET /bid-packages/{bidPackageId}
// Docs:
// https://aps.autodesk.com/en/docs/buildingconnected/v2/reference/http/buildingconnected-bid-packages-GET/
export function registerBidPackageTools(server: McpServer): void {
    server.registerTool(
        "list_bid_packages",
        {
            title: "List bid packages",
            description: "List bid packages. Maps to GET /bid-packages.",
            inputSchema: {
                limit: z
                    .number()
                    .int()
                    .min(1)
                    .max(100)
                    .optional()
                    .describe("Max results to return."),
                offset: z
                    .number()
                    .int()
                    .min(0)
                    .optional()
                    .describe("Pagination offset."),
            },
            annotations: { readOnlyHint: true },
        },
        async ({ limit, offset }) => {
            try {
                const data = await buildingConnectedClient.listBidPackages({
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
        "get_bid_package",
        {
            title: "Get bid package",
            description:
                "Retrieve a bid package by id. Maps to GET /bid-packages/{bidPackageId}.",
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
