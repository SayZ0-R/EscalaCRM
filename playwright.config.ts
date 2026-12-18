import { defineConfig } from "@playwright/test"
export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.ts",
  workers: 1,
  reporter: "list",
  timeout: 45000,
  use: {
    baseURL: "http://127.0.0.1:4323",
    actionTimeout: 7000,
    channel: process.env.PW_CHANNEL || "chrome",
    viewport: { width: 1366, height: 768 },
    screenshot: "only-on-failure",
    locale: "pt-BR",
    timezoneId: "America/Sao_Paulo",
  },
  webServer: [
    {
      command: "node dist/server/main.js",
      url: "http://127.0.0.1:4323",
      timeout: 15000,
      reuseExistingServer: false,
      env: {
        DATABASE_PATH: ":memory:",
        PORT: "4323",
        SUPABASE_URL: "",
        SUPABASE_PUBLISHABLE_KEY: "",
        SUPABASE_SECRET_KEY: "",
        OPENAI_API_KEY: "",
        WHATSAPP_APP_SECRET: "",
      },
    },
    {
      command: "node node_modules/vite/bin/vite.js --port 4324",
      url: "http://127.0.0.1:4324",
      timeout: 30000,
      reuseExistingServer: false,
      env: { PORT: "4323", ESCALA_E2E: "1" },
    },
  ],
})
