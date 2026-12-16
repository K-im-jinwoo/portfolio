import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "."),
      "next/link": "vinext/shims/link",
      "next/image": "vinext/shims/image",
      "next/navigation": path.resolve(
        import.meta.dirname,
        "tests/stubs/next-navigation.ts",
      ),
    },
  },
  test: {
    include: ["tests/**/*.test.{ts,tsx}"],
    environment: "jsdom",
    maxWorkers: 1,
    pool: "forks",
    setupFiles: ["./tests/setup.ts"],
  },
});
