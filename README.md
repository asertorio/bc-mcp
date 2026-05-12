# BuildingConnected MCP Server

A remote MCP server that exposes Autodesk BuildingConnected (v2) over the
Model Context Protocol's Streamable HTTP transport, so a Claude managed agent
(or any MCP client) can search opportunities, fetch bid packages, and
summarise tenders.

- Transport: **Streamable HTTP** at `POST /mcp`
- Server framework: **Express**
- MCP SDK: **`@modelcontextprotocol/sdk`** (official, TypeScript)
- Auth (client → server): **Bearer token** in `Authorization` header
- Auth (server → APS): **APS 3LO refresh token** exchanged for access tokens

## Tools

One tool per BuildingConnected v2 endpoint in scope — naming follows the API,
not synthetic verbs.

| Tool                  | Endpoint                                          |
|-----------------------|---------------------------------------------------|
| `list_bid_packages`   | `GET  /bid-packages`                              |
| `get_bid_package`     | `GET  /bid-packages/{bidPackageId}`               |
| `list_bids`           | `GET  /bids`                                      |
| `get_bid`             | `GET  /bids/{bidId}`                              |
| `get_bid_attachment`  | `GET  /bids/{bidId}/attachments/{attachmentId}`   |
| `list_bid_line_items` | `GET  /bids/{bidId}/line-items`                   |
| `list_bid_plugs`      | `GET  /bids/{bidId}/plugs`                        |
| `get_contact`         | `GET  /contacts/{contactId}`                      |
| `list_invites`        | `GET  /invites`                                   |
| `list_invite_notes`   | `GET  /invite-notes`                              |
| `create_invite_note`  | `POST /invite-notes`                              |

List endpoints currently accept `limit` and `offset`; once you confirm the
filter/query params from the APS reference pages, extend each tool's Zod
input schema in `src/tools/*.ts`. The `body` argument to `create_invite_note`
is intentionally a free-form JSON object — tighten it once the POST body
schema is finalised.

## 1. Local setup

Requires **Node.js 20+**.

```bash
git clone <this-repo>
cd bc-mcp
cp .env.example .env
# fill in MCP_AUTH_TOKEN, APS_CLIENT_ID, APS_CLIENT_SECRET, APS_REFRESH_TOKEN
npm install
npm run dev     # hot-reload with tsx
# or
npm run build && npm start
```

The server logs `buildingconnected-mcp listening on :3000`.

## 2. Required env vars

| Variable                     | Required | Description                                                                 |
|------------------------------|----------|-----------------------------------------------------------------------------|
| `PORT`                       | no       | Defaults to `3000`. Hosting platforms (Render, Cloud Run, Azure) set this.  |
| `MCP_AUTH_TOKEN`             | no       | Long random string sent as `Authorization: Bearer …`. **If unset, `/mcp` is open** — required for MCP clients that don't support a static bearer (e.g. ChatGPT connectors). Anyone who learns the URL can call /mcp in that mode. |
| `APS_CLIENT_ID`              | **yes**  | APS app client id.                                                          |
| `APS_CLIENT_SECRET`          | **yes**  | APS app client secret.                                                      |
| `APS_REFRESH_TOKEN`          | **yes**  | 3-legged refresh token for the user the server acts on behalf of.           |
| `BUILDINGCONNECTED_BASE_URL` | no       | Override the BC v2 base URL (defaults to the production APS endpoint).      |
| `APS_TOKEN_URL`              | no       | Override the APS OAuth token endpoint.                                      |

### Refresh-token rotation (important)

APS rotates the refresh token on every refresh call. This scaffold caches
the rotated token **in memory only**, which works fine for a long-running
process but **does not survive restarts**. For production deploys:

- Persist the rotated token to a secret store (Render Secret Files, Azure
  Key Vault, Google Secret Manager) and update `getApsAccessToken` to read
  and write it there, OR
- Switch to a **Secure Service Account (SSA)** for unattended access — the
  recommended pattern for headless workflows. See
  https://aps.autodesk.com/blog/announcing-secure-service-accounts.

## 3. Testing locally

```bash
# health
curl http://localhost:3000/health
# -> {"status":"ok"}

# unauthorized (no bearer)
curl -i -X POST http://localhost:3000/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
# -> HTTP/1.1 401 Unauthorized

# list tools (replace TOKEN)
curl -s -X POST http://localhost:3000/mcp \
  -H "Authorization: Bearer $MCP_AUTH_TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'

# call a tool
curl -s -X POST http://localhost:3000/mcp \
  -H "Authorization: Bearer $MCP_AUTH_TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"list_bid_packages","arguments":{"limit":5}}}'
```

You can also point the MCP Inspector at `http://localhost:3000/mcp` with
the bearer token configured as an HTTP header.

## 4. Deploying to Render

1. Push this repo to GitHub.
2. In Render, **New → Web Service** and connect the repo.
3. **Environment:** Node.
4. **Build command:** `npm install && npm run build`
5. **Start command:** `npm start`
6. **Environment variables:** add `MCP_AUTH_TOKEN`, `APS_CLIENT_ID`,
   `APS_CLIENT_SECRET`, `APS_REFRESH_TOKEN`. Leave `PORT` unset — Render
   injects it automatically.
7. Deploy. The service will be reachable at
   `https://<your-service>.onrender.com`.

The same shape works on **Railway**, **Azure App Service**, and
**Cloud Run** — the entry point reads `PORT` from the environment and binds
to it, which is what all four platforms require.

## 5. Hooking up a Claude managed agent

Once deployed, give the managed agent the MCP server URL:

```
https://<your-service>.onrender.com/mcp
```

…and configure the agent to send the bearer token from `MCP_AUTH_TOKEN` in
the `Authorization` header of every request.

## Project layout

```
.
├── package.json
├── tsconfig.json
├── .env.example
└── src/
    ├── index.ts                    # Express + Streamable HTTP wiring
    ├── auth.ts                     # Bearer middleware + APS token refresh
    ├── buildingconnected/
    │   └── client.ts               # Typed BC v2 client (all 11 endpoints)
    └── tools/
        ├── shared.ts               # toolResult / toolError helpers
        ├── bid-packages.ts         # list_bid_packages, get_bid_package
        ├── bids.ts                 # list_bids, get_bid, get_bid_attachment, list_bid_line_items, list_bid_plugs
        ├── contacts.ts             # get_contact
        ├── invites.ts              # list_invites
        └── invite-notes.ts         # list_invite_notes, create_invite_note
```
