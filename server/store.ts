import { DatabaseSync } from "node:sqlite"
import { mkdirSync } from "node:fs"
import { dirname } from "node:path"
import { createClient } from "@supabase/supabase-js"
import { empty, type Workspace } from "../shared/model.js"
import { ensure } from "../shared/finance.js"
export class Conflict extends Error {}
export class Unauthorized extends Error {}
export interface Store {
  remote: boolean
  user: (header?: string) => Promise<string>
  read: (user: string) => Promise<Workspace>
  write: (user: string, w: Workspace) => Promise<void>
  close: () => void
}
function encode(w: Workspace) {
  const data = JSON.stringify({ ...w, version: w.version + 1 })
  ensure(
    Buffer.byteLength(data) <= 25 * 1024 * 1024,
    "Espaço de 25 MB atingido. Remova anexos para continuar.",
  )
  return data
}
export function local(path: string): Store {
  if (path !== ":memory:") mkdirSync(dirname(path), { recursive: true })
  const db = new DatabaseSync(path)
  db.exec(
    "PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS workspace (id TEXT PRIMARY KEY, version INTEGER NOT NULL, body TEXT NOT NULL)",
  )
  const select = db.prepare("SELECT body FROM workspace WHERE id=?")
  const insert = db.prepare("INSERT OR IGNORE INTO workspace VALUES(?,0,?)")
  const update = db.prepare("UPDATE workspace SET body=?, version=version+1 WHERE id=? AND version=?")
  return {
    remote: false,
    user: async () => "local",
    close: () => db.close(),
    async read(user) {
      const row = select.get(user)
      if (row) return JSON.parse(String(row.body))
      insert.run(user, JSON.stringify(empty()))
      return JSON.parse(String(select.get(user)?.body))
    },
    async write(user, w) {
      if (!update.run(encode(w), user, w.version).changes) throw new Conflict()
      w.version++
    },
  }
}
export function supabase(url: string, secret: string): Store {
  const api = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } })
  return {
    remote: true,
    close: () => {},
    async user(header) {
      if (!header?.startsWith("Bearer ")) throw new Unauthorized()
      const { data, error } = await api.auth.getUser(header.slice(7))
      if (error || !data.user) throw new Unauthorized()
      return data.user.id
    },
    async read(user) {
      const { error, data } = await api
        .from("escala_workspaces")
        .select("body")
        .eq("owner", user)
        .maybeSingle()
      if (error) throw error
      if (data) return data.body
      const initial = empty()
      const created = await api
        .from("escala_workspaces")
        .upsert({ owner: user, version: 0, body: initial }, { onConflict: "owner", ignoreDuplicates: true })
      if (created.error) throw created.error
      const result = await api.from("escala_workspaces").select("body").eq("owner", user).single()
      if (result.error) throw result.error
      return result.data.body
    },
    async write(user, w) {
      const { error, data } = await api
        .from("escala_workspaces")
        .update({ body: JSON.parse(encode(w)), version: w.version + 1 })
        .eq("owner", user)
        .eq("version", w.version)
        .select("version")
      if (error) throw error
      if (!data.length) throw new Conflict()
      w.version++
    },
  }
}
