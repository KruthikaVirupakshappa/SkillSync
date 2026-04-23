import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

<<<<<<< Updated upstream
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api/auth": {
        target: "http://localhost:3001",
        rewrite: (path) => path.replace(/^\/api/, "")
      },
      "/api/members": {
        target: "http://localhost:3002",
        rewrite: (path) => path.replace(/^\/api/, "")
      },
      "/api/posts": {
        target: "http://localhost:3002",
        rewrite: (path) => path.replace(/^\/api/, "")
      },
      "/api/recruiters": {
        target: "http://localhost:3003",
        rewrite: (path) => path.replace(/^\/api/, "")
      },
      "/api/connections": {
        target: "http://localhost:3004",
        rewrite: (path) => path.replace(/^\/api/, "")
      },
      "/api/jobs": {
        target: "http://localhost:3005",
        rewrite: (path) => path.replace(/^\/api/, "")
      },
      "/api/applications": {
        target: "http://localhost:3006",
        rewrite: (path) => path.replace(/^\/api/, "")
      },
      "/api/threads": {
        target: "http://localhost:3007",
        rewrite: (path) => path.replace(/^\/api/, "")
      },
      "/api/messages": {
        target: "http://localhost:3007",
        rewrite: (path) => path.replace(/^\/api/, "")
      },
      "/api/analytics": {
        target: "http://localhost:3008",
        rewrite: (path) => path.replace(/^\/api/, "")
      },
      "/api/events": {
        target: "http://localhost:3008",
        rewrite: (path) => path.replace(/^\/api/, "")
      },
      "/api/ai": {
        target: "http://localhost:3009",
        rewrite: (path) => path.replace(/^\/api/, "")
      }
=======
/** Avoid EPIPE / broken pipe on large multipart uploads (photo / resume). */
const proxyLong = {
  changeOrigin: true,
  timeout: 120_000,
  proxyTimeout: 120_000
} as const;

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  /** If set (e.g. http://localhost:3000), all `/api/*` goes to the gateway — best for uploads. */
  const gateway = env.VITE_PROXY_GATEWAY?.trim();

  const serviceProxies: Record<string, object> = {
    "/api/auth": {
      target: "http://localhost:3001",
      rewrite: (path: string) => path.replace(/^\/api/, ""),
      ...proxyLong
    },
    "/api/members": {
      target: "http://localhost:3002",
      rewrite: (path: string) => path.replace(/^\/api/, ""),
      ...proxyLong
    },
    "/api/posts": {
      target: "http://localhost:3002",
      rewrite: (path: string) => path.replace(/^\/api/, ""),
      ...proxyLong
    },
    "/api/recruiters": {
      target: "http://localhost:3003",
      rewrite: (path: string) => path.replace(/^\/api/, ""),
      ...proxyLong
    },
    "/api/connections": {
      target: "http://localhost:3004",
      rewrite: (path: string) => path.replace(/^\/api/, ""),
      ...proxyLong
    },
    "/api/jobs": {
      target: "http://localhost:3005",
      rewrite: (path: string) => path.replace(/^\/api/, ""),
      ...proxyLong
    },
    "/api/applications": {
      target: "http://localhost:3006",
      rewrite: (path: string) => path.replace(/^\/api/, ""),
      ...proxyLong
    },
    "/api/threads": {
      target: "http://localhost:3007",
      rewrite: (path: string) => path.replace(/^\/api/, ""),
      ...proxyLong
    },
    "/api/messages": {
      target: "http://localhost:3007",
      rewrite: (path: string) => path.replace(/^\/api/, ""),
      ...proxyLong
    },
    "/api/analytics": {
      target: "http://localhost:3008",
      rewrite: (path: string) => path.replace(/^\/api/, ""),
      ...proxyLong
    },
    "/api/events": {
      target: "http://localhost:3008",
      rewrite: (path: string) => path.replace(/^\/api/, ""),
      ...proxyLong
    },
    "/api/ai": {
      target: "http://localhost:3010",
      rewrite: (path: string) => path.replace(/^\/api/, ""),
      ...proxyLong
>>>>>>> Stashed changes
    }
  }
});
