import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  test: {
    environment: "node",
    include: ["src/__tests__/**/*.test.ts"],
    env: {
      SKIP_ENV_VALIDATION: "true",
      NODE_ENV: "test",
      NEXT_PUBLIC_SOCKET_SERVER_URL: "http://localhost:5000",
    },
  },
});
