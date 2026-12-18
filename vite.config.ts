import { defineConfig } from "vitest/config"
import react from "@vitejs/plugin-react"
import tailwind from "@tailwindcss/vite"
import "dotenv/config"
export default defineConfig({
  cacheDir: process.env.ESCALA_E2E ? "node_modules/.vite-e2e" : "node_modules/.vite",
  plugins: [react(), tailwind()],
  build: {
    outDir: "dist/web",
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "charts",
              test: /node_modules[\\/](recharts|d3-|victory-vendor|@reduxjs|react-redux|immer|decimal.js)/,
            },
            {
              name: "framework",
              test: /node_modules[\\/](react-dom|react-router|scheduler|@tanstack|@radix-ui)/,
            },
            { name: "validation", test: /node_modules[\\/](zod|react-hook-form|date-fns)/ },
          ],
        },
      },
    },
  },
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
    proxy: {
      "/api": {
        target: "http://127.0.0.1:" + (process.env.PORT || 4310),
        changeOrigin: false,
      },
    },
  },
  test: { include: ["tests/**/*.test.{ts,tsx}"] },
})
