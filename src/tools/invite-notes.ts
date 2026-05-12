import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { buildingConnectedClient } from "../buildingconnected/client.js";
import { toolError, toolResult } from "./shared.js";

// Endpoints:
//   list_invite_notes  -> GET  /invite-notes
//   create_invite_note -> POST /invite-notes
// Docs:
// https://aps.autodesk.com/en/docs/buildingconnected/v2/reference/http/buildingconnected-invite-notes-GET/
// https://aps.autodesk.com/en/docs/buildingconnected/v2/reference/http/buildingconnected-invite-notes-POST/
export function registerInviteNoteTools(server: McpServer): void {
    server.registerTool(
        "list_invite_notes",
        {
            title: "List invite notes",
            description:
                "List notes attached to invites. Maps to GET /invite-notes.",
            inputSchema: {
                limit: z.number().int().min(1).max(100).optional(),
                offset: z.number().int().min(0).optional(),
            },
            annotations: { readOnlyHint: true },
        },
        async ({ limit, offset }) => {
            try {
                const data = await buildingConnectedClient.listInviteNotes({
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
        "create_invite_note",
        {
            title: "Create invite note",
            description:
                "Create a new note on an invite. Maps to POST /invite-notes. " +
                "The exact body schema is set by the BuildingConnected v2 API — " +
                "pass the fields documented there (typically including an invite " +
                "reference and the note text).",
            inputSchema: {
                body: z
                    .record(z.unknown())
                    .describe(
                        "The JSON body to POST to /invite-notes (see APS docs for the schema).",
                    ),
            },
        },
        async ({ body }) => {
            try {
                const data =
                    await buildingConnectedClient.createInviteNote(body);
                return toolResult(data);
            } catch (err) {
                return toolError(err);
            }
        },
    );
}
