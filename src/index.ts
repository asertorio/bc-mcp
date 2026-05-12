import express, { type Request, type Response } from "express";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { isAuthDisabled, requireBearerToken } from "./auth.js";
import { registerBidPackageTools } from "./tools/bid-packages.js";
import { registerBidTools } from "./tools/bids.js";
import { registerContactTools } from "./tools/contacts.js";
import { registerInviteTools } from "./tools/invites.js";
import { registerInviteNoteTools } from "./tools/invite-notes.js";

const PORT = Number(process.env.PORT ?? 3000);

function createMcpServer(): McpServer {
    const server = new McpServer({
        name: "buildingconnected-mcp",
        version: "0.1.0",
    });
    registerBidPackageTools(server);
    registerBidTools(server);
    registerContactTools(server);
    registerInviteTools(server);
    registerInviteNoteTools(server);
    return server;
}

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "4mb" }));

app.get("/health", (_req: Request, res: Response) => {
    res.json({ status: "ok" });
});

// Stateless Streamable HTTP: a fresh McpServer + transport per request.
// Mirrors the pattern in aps-mcp-app-example.
app.all("/mcp", requireBearerToken, async (req: Request, res: Response) => {
    const server = createMcpServer();
    const transport = new StreamableHTTPServerTransport({
        sessionIdGenerator: undefined,
    });
    res.on("close", () => {
        void transport.close();
        void server.close();
    });
    try {
        await server.connect(transport);
        await transport.handleRequest(req, res, req.body);
    } catch (err) {
        console.error("MCP request failed:", err);
        if (!res.headersSent) {
            res.status(500).json({
                error: err instanceof Error ? err.message : "internal error",
            });
        }
    }
});

app.listen(PORT, () => {
    console.log(`buildingconnected-mcp listening on :${PORT}`);
    if (isAuthDisabled()) {
        console.warn(
            "WARNING: MCP_AUTH_TOKEN is not set — /mcp is OPEN to the public internet.",
        );
    } else {
        console.log("Auth: bearer token required on /mcp.");
    }
});
