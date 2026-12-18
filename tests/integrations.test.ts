import { createHmac } from "node:crypto"
import { afterEach, it, expect, vi } from "vitest"
import { supabase, local, Unauthorized } from "../server/store"
import { appFor } from "../server/api"
import { apply } from "../server/actions"
import { empty } from "../shared/model"
afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

it("usa o usuário validado na leitura e atualização remotas", async () => {
  const owner = "59d96574-24f4-46ea-ba84-d89038ad1a6d"
  const w = empty()
  const calls: string[] = []
  const mock = vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
    const url = new URL(input instanceof Request ? input.url : String(input))
    calls.push(url.pathname)
    if (url.pathname === "/auth/v1/user")
      return Response.json({
        id: owner,
        email: "teste@example.invalid",
        aud: "authenticated",
        role: "authenticated",
      })
    expect(url.searchParams.get("owner")).toBe("eq." + owner)
    if (init?.method === "PATCH") {
      expect(url.searchParams.get("version")).toBe("eq.0")
      expect(JSON.parse(String(init.body)).version).toBe(1)
      return Response.json([{ version: 1 }])
    }
    return Response.json([{ body: w }])
  })
  vi.stubGlobal("fetch", mock)
  const db = supabase("https://projeto.supabase.co", "sb_secret_teste")
  await expect(db.user()).rejects.toBeInstanceOf(Unauthorized)
  const user = await db.user("Bearer token-de-teste")
  expect(user).toBe(owner)
  const data = await db.read(user)
  expect(data).toEqual(w)
  await db.write(user, data)
  expect(data.version).toBe(1)
  expect(calls).toEqual(["/auth/v1/user", "/rest/v1/escala_workspaces", "/rest/v1/escala_workspaces"])
})
it("processa só mensagens autenticadas e reconhece o desafio da Meta", async () => {
  vi.stubEnv("WHATSAPP_APP_SECRET", "segredo")
  vi.stubEnv("WHATSAPP_PHONE_NUMBER_ID", "123")
  vi.stubEnv("WHATSAPP_VERIFY_TOKEN", "teste")
  const db = local(":memory:")
  const w = await db.read("local")
  apply(w, { type: "lead", data: { name: "Contato", phone: "11912345678" } })
  await db.write("local", w)
  const app = appFor(db)
  try {
    const challenge = await app.inject({
      method: "GET",
      url: "/api/whatsapp?hub.mode=subscribe&hub.verify_token=teste&hub.challenge=321",
    })
    expect(challenge.body).toBe("321")
    const payload = JSON.stringify({
      entry: [
        {
          changes: [
            {
              value: {
                metadata: { phone_number_id: "123" },
                messages: [{ from: "5511912345678", id: "a", text: { body: "Teste" } }],
              },
            },
          ],
        },
      ],
    })
    const post = (signature: string) =>
      app.inject({
        method: "POST",
        url: "/api/whatsapp",
        headers: { "content-type": "application/json", "x-hub-signature-256": signature },
        payload,
      })
    expect((await post("inválida")).statusCode).toBe(403)
    const signature = "sha256=" + createHmac("sha256", "segredo").update(payload).digest("hex")
    expect((await post(signature)).statusCode).toBe(200)
    expect((await post(signature)).statusCode).toBe(200)
    expect((await db.read("local")).messages).toHaveLength(1)
  } finally {
    await app.close()
  }
})
