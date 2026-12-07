/// <reference types="vitest" />
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { appendFile, mkdir } from "node:fs/promises";
import type { IncomingMessage, ServerResponse } from "node:http";
import path from "node:path";
import { defineConfig, loadEnv, type Plugin } from "vite";
import {
  processDemoSubmission,
  type NormalizedDemoRecord,
} from "./api/demo-request.ts";

function readJsonBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;

    req.on("data", (chunk: Buffer) => {
      totalBytes += chunk.length;
      if (totalBytes > 64 * 1024) {
        reject(new Error("Payload too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on("end", () => {
      const text = Buffer.concat(chunks).toString("utf8").trim();
      if (!text) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(text));
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });

    req.on("error", reject);
  });
}

function nitiDemoApiPlugin(env: Record<string, string>): Plugin {
  const handler = async (
    req: IncomingMessage,
    res: ServerResponse,
    next: () => void,
  ) => {
    const reqUrl = req.url?.split("?")[0];
    if (reqUrl !== "/api/demo-request") {
      next();
      return;
    }

    if (req.method === "OPTIONS") {
      res.statusCode = 204;
      res.setHeader("Allow", "POST, OPTIONS");
      res.end();
      return;
    }

    if (req.method !== "POST") {
      res.statusCode = 405;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.end(
        JSON.stringify({
          ok: false,
          code: "METHOD_NOT_ALLOWED",
          error: "Method not allowed. Use POST.",
        }),
      );
      return;
    }

    let rawBody: unknown;
    try {
      rawBody = await readJsonBody(req);
    } catch (error) {
      res.statusCode = 400;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.end(
        JSON.stringify({
          ok: false,
          code: "VALIDATION_ERROR",
          error:
            error instanceof Error ? error.message : "Invalid JSON request body.",
        }),
      );
      return;
    }

    const dataDir = path.resolve(process.cwd(), ".data");
    const ndjsonPath = path.join(dataDir, "demo-requests.ndjson");

    const result = await processDemoSubmission(
      rawBody,
      {
        WEBHOOK_URL: env.WEBHOOK_URL ?? process.env.WEBHOOK_URL,
        RESEND_API_KEY: env.RESEND_API_KEY ?? process.env.RESEND_API_KEY,
        DEMO_NOTIFY_EMAIL:
          env.DEMO_NOTIFY_EMAIL ?? process.env.DEMO_NOTIFY_EMAIL,
        DEMO_FROM_EMAIL: env.DEMO_FROM_EMAIL ?? process.env.DEMO_FROM_EMAIL,
        FORMSPREE_ENDPOINT:
          env.FORMSPREE_ENDPOINT ?? process.env.FORMSPREE_ENDPOINT,
      },
      {
        onLocalPersist: async (record: NormalizedDemoRecord) => {
          await mkdir(dataDir, { recursive: true });
          await appendFile(ndjsonPath, `${JSON.stringify(record)}\n`, "utf8");
        },
      },
    );

    res.statusCode = result.status;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    res.end(JSON.stringify(result.body));
  };

  return {
    name: "niti-demo-api-middleware",
    configureServer(server) {
      server.middlewares.use(handler);
    },
    configurePreviewServer(server) {
      server.middlewares.use(handler);
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    plugins: [react(), tailwindcss(), nitiDemoApiPlugin(env)],
    clearScreen: false,
    server: {
      port: 1420,
      strictPort: true,
    },
    test: {
      environment: "jsdom",
      globals: true,
      include: ["src/**/*.test.{ts,tsx}", "api/**/*.test.ts"],
    },
  };
});
