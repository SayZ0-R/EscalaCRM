import { it, expect } from "vitest"
import { mkdtempSync, unlinkSync, rmdirSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { local } from "../server/store"
import { backup } from "../server/backup"
import { apply } from "../server/actions"

it("preserva o estado no disco e gera uma cópia restaurável sem parar o banco", async () => {
  const dir = mkdtempSync(join(tmpdir(), "escala-test-"))
  const file = join(dir, "origem.sqlite")
  const db = local(file)
  const w = await db.read("local")
  apply(w, { type: "lead", data: { name: "Contato teste", phone: "1133331111" } })
  await db.write("local", w)
  const copy = backup(file, dir)
  db.close()
  for (const path of [file, copy]) {
    const reopened = local(path)
    try {
      expect(await reopened.read("local")).toEqual(w)
    } finally {
      reopened.close()
      unlinkSync(path)
    }
  }
  rmdirSync(dir)
})
