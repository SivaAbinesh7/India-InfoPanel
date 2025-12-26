import "dotenv/config";
import dns from "node:dns";
import express from "express";
import type { Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { serveStatic } from "./static";
import { createServer, type Server } from "http";

// Prefer IPv4 to avoid NAT64/IPv6 connectivity issues on Windows networks
if (typeof dns.setDefaultResultOrder === "function") {
  dns.setDefaultResultOrder("ipv4first");
}

const app = express();

declare module "http" {
  interface IncomingMessage {
    rawBody: unknown;
  }
}

declare global {
  // ts-node/tsx reload can cause this file to run multiple times; preserve a reference
  // so we can gracefully close the previous server before binding again.
  // eslint-disable-next-line no-var
  var __INDIA_INFO_PANEL_SERVER__: Server | undefined;
}

async function closeExistingServer(server?: Server) {
  if (!server) {
    return;
  }

  await new Promise<void>((resolve) => {
    server.close((err) => {
      if (err) {
        log(`failed to close previous server: ${err.message}`, "server");
      }

      resolve();
    });
  });
}

async function createHttpServer(): Promise<Server> {
  await closeExistingServer(globalThis.__INDIA_INFO_PANEL_SERVER__);

  const httpServer = createServer(app);
  globalThis.__INDIA_INFO_PANEL_SERVER__ = httpServer;

  return httpServer;
}

app.use(
  express.json({
    verify: (req: Request, _res: Response, buf: Buffer) => {
      req.rawBody = buf;
    },
  }),
);

app.use(express.urlencoded({ extended: false }));

export function log(message: string, source = "express") {
  const formattedTime = new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  console.log(`${formattedTime} [${source}] ${message}`);
}

app.use((req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: unknown;

  const originalResJson = res.json.bind(res);
  res.json = function jsonWithCapture(bodyJson: unknown, ...args: unknown[]) {
    capturedJsonResponse = bodyJson;
    return originalResJson(bodyJson, ...(args as []));
  } as typeof res.json;

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  const httpServer = await createHttpServer();
  await registerRoutes(httpServer, app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (process.env.NODE_ENV === "production") {
    serveStatic(app);
  } else {
    const { setupVite } = await import("./vite");
    await setupVite(httpServer, app);
  }

  // ALWAYS serve the app on the port specified in the environment variable PORT
  // Other ports are firewalled. Default to 5000 if not specified.
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = parseInt(process.env.PORT || "5000", 10);
  const listenOptions: {
    port: number;
    host: string;
    reusePort?: boolean;
  } = {
    port,
    host: "0.0.0.0",
  };

  // Windows does not support SO_REUSEPORT and throws ENOTSUP
  if (process.platform !== "win32") {
    listenOptions.reusePort = true;
  }

  httpServer.listen(listenOptions, () => {
    log(`serving on port ${port}`);
  });
})();
