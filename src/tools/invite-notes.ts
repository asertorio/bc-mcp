import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { buildingConnectedClient } from "../buildingconnected/client.js";
import { toolError, toolResult } from "./shared.js";

// Docs:
// https://aps.autodesk.com/en/docs/buildingconnected/v2/reference/http/buildingconnected-invite-notes-GET/
// https://aps.autodesk.com/en/docs/buildingconnected/v2/reference/http/buildingconnected-invite-notes-POST/
export function registerInviteNoteTools(server: McpServer): void {
    server.registerTool(
        "list_invite_notes",
        {
            title: "List invite notes",
            description:
                "List internal notes attached to invites. The API requires at least one of projectId or currentAccLinkedProjectId. Scope: data:read.",
            inputSchema: {
                cursor: z.string().optional().describe("cursorState token."),
                limit: z.number().int().min(1).max(100).optional(),
                projectId: z
                    .string()
                    .optional()
                    .describe(
                        "BC project ID. Required if currentAccLinkedProjectId is not given.",
                    ),
                currentAccLinkedProjectId: z
                    .string()
                    .optional()
                    .describe(
                        "Forma project ID. Required if projectId is not given.",
                    ),
                bidPackageId: z.string().optional(),
                inviteId: z.string().optional(),
                bidderCompanyId: z.string().optional(),
                includeExternal: z
                    .boolean()
                    .optional()
                    .describe(
                        "Include notes from external companies (requires projectId or currentAccLinkedProjectId).",
                    ),
            },
            annotations: { readOnlyHint: true },
        },
        async ({
            cursor,
            limit,
            projectId,
            currentAccLinkedProjectId,
            bidPackageId,
            inviteId,
            bidderCompanyId,
            includeExternal,
        }) => {
            if (!projectId && !currentAccLinkedProjectId) {
                return toolError(
                    new Error(
                        "At least one of projectId or currentAccLinkedProjectId is required by /invite-notes.",
                    ),
                );
            }
            try {
                const data = await buildingConnectedClient.listInviteNotes({
                    cursorState: cursor,
                    limit,
                    "filter[projectId]": projectId,
                    "filter[currentAccLinkedProjectId]":
                        currentAccLinkedProjectId,
                    "filter[bidPackageId]": bidPackageId,
                    "filter[inviteId]": inviteId,
                    "filter[bidderCompanyId]": bidderCompanyId,
                    includeExternal,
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
                "Create an internal note on an invite. Notes are visible to the project team only, not the bidder. Scope: data:write.",
            inputSchema: {
                inviteId: z
                    .string()
                    .min(1)
                    .max(24)
                    .describe(
                        "ID of the invite the note is associated with (max 24 chars).",
                    ),
                note: z
                    .string()
                    .min(1)
                    .max(65536)
                    .describe(
                        "Internal memo text for tracking progress (max 65536 chars).",
                    ),
            },
        },
        async ({ inviteId, note }) => {
            try {
                const data = await buildingConnectedClient.createInviteNote({
                    inviteId,
                    note,
                });
                return toolResult(data);
            } catch (err) {
                return toolError(err);
            }
        },
    );
}
