import "dotenv/config"
import { local, supabase } from "./store.js"
import { appFor } from "./api.js"
import { existsSync } from "node:fs"
const { SUPABASE_URL: url, SUPABASE_SECRET_KEY: secret, SUPABASE_PUBLISHABLE_KEY: key } = process.env
if ((url || secret || key) && !(url && secret && key))
  throw Error("Configuração incompleta do Supabase. Confira .env.example.")
if (key && (!key.startsWith("sb_publishable_") || key === secret))
  throw Error("Use uma chave pública sb_publishable_ em SUPABASE_PUBLISHABLE_KEY.")
const store =
  url && secret ? supabase(url, secret) : local(process.env.DATABASE_PATH || "data/escala.sqlite")
const app = appFor(store, existsSync("dist/web/index.html"))
const address = await app.listen({ port: Number(process.env.PORT || 4310), host: "127.0.0.1" })
console.log("Escala CRM em " + address)
