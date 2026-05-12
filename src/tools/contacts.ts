import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { buildingConnectedClient } from "../buildingconnected/client.js";
import { toolError, toolResult } from "./shared.js";

// Endpoints:
//   get_contact -> GET /contacts/{contactId}
// Docs:
// https://aps.autodesk.com/en/docs/buildingconnected/v2/reference/http/buildingconnected-contacts-:contactId-GET/
export function registerContactTools(server: McpServer): void {
    server.registerTool(
        "get_contact",
        {
            title: "Get contact",
            description:
                "Retrieve a contact by id. Maps to GET /contacts/{contactId}.",
            inputSchema: {
                contactId: z.string().min(1).describe("The contact ID."),
            },
            annotations: { readOnlyHint: true },
        },
        async ({ contactId }) => {
            try {
                const data = await buildingConnectedClient.getContact(contactId);
                return toolResult(data);
            } catch (err) {
                return toolError(err);
            }
        },
    );
}
