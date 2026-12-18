import "dotenv/config"
import { DatabaseSync } from "node:sqlite"
import { mkdirSync } from "node:fs"
import { resolve } from "node:path"
import { pathToFileURL } from "node:url"

export function backup(source: string, directory: string) {
  const db = new DatabaseSync(source, { readOnly: true })
  try {
    const row = db.prepare("SELECT body FROM workspace WHERE id='local'").get()
    if (!row) throw Error("O espaço local ainda não foi aberto.")
    const name = "escala-" + new Date().toISOString().replaceAll(":", "-") + ".sqlite"
    const target = resolve(directory, name)
    mkdirSync(directory, { recursive: true })
    db.prepare("VACUUM INTO ?").run(target)
    const check = new DatabaseSync(target, { readOnly: true })
    try {
      if (check.prepare("PRAGMA integrity_check").get()?.integrity_check !== "ok")
        throw Error("Falha na verificação da cópia.")
    } finally {
      check.close()
    }
    return target
  } finally {
    db.close()
  }
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  if (process.env.SUPABASE_URL)
    throw Error("Este comando é exclusivo do banco local. Use o backup do projeto Supabase.")
  console.log(
    "Cópia verificada em",
    backup(process.env.DATABASE_PATH || "data/escala.sqlite", "data/backups"),
  )
}
