/**
 * One-time APS 3-legged OAuth helper.
 *
 * Reads APS_CLIENT_ID + APS_CLIENT_SECRET from .env, runs the
 * authorization-code + PKCE flow against APS, and displays the resulting
 * refresh_token in your browser so you can paste it into Render as
 * APS_REFRESH_TOKEN. Nothing is written to disk; the token never appears
 * on stdout.
 *
 * Prerequisite: register http://localhost:8765/callback as an allowed
 * callback URL on your APS app at https://aps.autodesk.com/myapps.
 *
 * Run with: npm run aps-login
 */
import "dotenv/config";
import express from "express";
import { createHash, randomBytes } from "node:crypto";
import { exec } from "node:child_process";

const CLIENT_ID = process.env.APS_CLIENT_ID;
const CLIENT_SECRET = process.env.APS_CLIENT_SECRET;
const SCOPES = process.env.APS_SCOPES ?? "data:read data:write";
const PORT = Number(process.env.APS_LOGIN_PORT ?? 8765);
const REDIRECT_URI = `http://localhost:${PORT}/callback`;

const APS_AUTH_URL =
    "https://developer.api.autodesk.com/authentication/v2/authorize";
const APS_TOKEN_URL =
    process.env.APS_TOKEN_URL ??
    "https://developer.api.autodesk.com/authentication/v2/token";

if (!CLIENT_ID || !CLIENT_SECRET) {
    console.error(
        "APS_CLIENT_ID and APS_CLIENT_SECRET must be set in .env before running this helper.",
    );
    process.exit(1);
}

function base64url(buf: Buffer): string {
    return buf.toString("base64url");
}

const codeVerifier = base64url(randomBytes(32));
const codeChallenge = base64url(
    createHash("sha256").update(codeVerifier).digest(),
);
const state = randomBytes(16).toString("hex");

const authUrl = new URL(APS_AUTH_URL);
authUrl.searchParams.set("response_type", "code");
authUrl.searchParams.set("client_id", CLIENT_ID);
authUrl.searchParams.set("redirect_uri", REDIRECT_URI);
authUrl.searchParams.set("scope", SCOPES);
authUrl.searchParams.set("state", state);
authUrl.searchParams.set("code_challenge", codeChallenge);
authUrl.searchParams.set("code_challenge_method", "S256");
authUrl.searchParams.set("prompt", "login");

const app = express();

function fail(res: express.Response, message: string, code = 400): void {
    res.status(code).send(
        `<h1>Failed</h1><pre>${escapeHtml(message)}</pre>`,
    );
    console.error(message);
    setTimeout(() => process.exit(1), 200);
}

function escapeHtml(s: string): string {
    return s
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

app.get("/callback", async (req, res) => {
    const code = req.query.code;
    const returnedState = req.query.state;
    const error = req.query.error;

    if (error) {
        fail(
            res,
            `Authorisation error: ${error} ${req.query.error_description ?? ""}`,
        );
        return;
    }
    if (returnedState !== state) {
        fail(res, "State mismatch — start over.");
        return;
    }
    if (typeof code !== "string") {
        fail(res, "Missing code in callback.");
        return;
    }

    try {
        const basic = Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString(
            "base64",
        );
        const r = await fetch(APS_TOKEN_URL, {
            method: "POST",
            headers: {
                Authorization: `Basic ${basic}`,
                "Content-Type": "application/x-www-form-urlencoded",
                Accept: "application/json",
            },
            body: new URLSearchParams({
                grant_type: "authorization_code",
                code,
                code_verifier: codeVerifier,
                redirect_uri: REDIRECT_URI,
            }),
        });
        const text = await r.text();
        if (!r.ok) {
            fail(res, `Token exchange failed: ${r.status}\n${text}`, 500);
            return;
        }
        const data = JSON.parse(text) as {
            access_token: string;
            refresh_token: string;
            expires_in: number;
            scope?: string;
        };
        const refreshToken = data.refresh_token;
        res.send(`<!doctype html>
<html><head><meta charset="utf-8"><title>APS refresh token</title>
<style>
  body{font-family:system-ui,-apple-system,sans-serif;max-width:760px;margin:48px auto;padding:0 16px;line-height:1.5;color:#222;}
  code{display:block;padding:14px;background:#f4f4f4;border-radius:6px;white-space:pre-wrap;word-break:break-all;font-size:13px;font-family:ui-monospace,Menlo,Consolas,monospace;}
  button{margin-top:10px;padding:8px 14px;font-size:14px;border:1px solid #bbb;background:#fff;border-radius:6px;cursor:pointer;}
  button:hover{background:#f0f0f0;}
  .meta{color:#666;font-size:13px;margin-top:32px;}
</style></head>
<body>
<h1>Success</h1>
<p>Copy this value and paste it into Render as <strong>APS_REFRESH_TOKEN</strong>:</p>
<code id="t">${escapeHtml(refreshToken)}</code>
<button onclick="navigator.clipboard.writeText(document.getElementById('t').textContent.trim());this.textContent='Copied';">Copy to clipboard</button>
<p class="meta">Scope: ${escapeHtml(data.scope ?? "(not returned)")} · Access-token TTL: ${data.expires_in}s</p>
<p class="meta">The helper has exited. You can close this tab.</p>
</body></html>`);
        console.log("Success — refresh token shown in your browser. Helper exiting.");
        setTimeout(() => process.exit(0), 500);
    } catch (e) {
        fail(res, `Token exchange exception: ${String(e)}`, 500);
    }
});

app.listen(PORT, () => {
    console.log(`Listening on ${REDIRECT_URI}`);
    console.log("");
    console.log("If your browser does not open automatically, visit:");
    console.log(authUrl.toString());
    console.log("");

    const url = authUrl.toString();
    const cmd =
        process.platform === "win32"
            ? `start "" "${url}"`
            : process.platform === "darwin"
              ? `open "${url}"`
              : `xdg-open "${url}"`;
    exec(cmd, () => {
        /* best-effort browser open; ignore errors */
    });
});
