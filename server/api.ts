import { createHash } from "node:crypto"
import { readFile } from "node:fs/promises"
import { studentForm, canOffer, findLead } from "../shared/model.js"
import { timeNow } from "../shared/dates.js"
import Fastify from "fastify"
import staticFiles from "@fastify/static"
import { z } from "zod"
import { resolve } from "node:path"
import { apply } from "./actions.js"
import { Conflict, Unauthorized, type Store } from "./store.js"
import { BusinessError, ensure } from "../shared/finance.js"
import { aiEnabled, analyze, answer, extract, interpret } from "./intelligence.js"
import { verify, receive } from "./webhook.js"
import { command } from "../shared/model.js"
export function appFor(store: Store, serve = false) {
  const app = Fastify({ bodyLimit: 6500000 })
  const {
    WHATSAPP_APP_SECRET: secret,
    WHATSAPP_VERIFY_TOKEN: token,
    WHATSAPP_PHONE_NUMBER_ID: number,
  } = process.env
  const whatsapp = Boolean(secret && token && number && !store.remote)
  app.addHook("onClose", async () => store.close())
  app.addHook("onRequest", async (req, res) => {
    res
      .header("X-Content-Type-Options", "nosniff")
      .header("X-Frame-Options", "DENY")
      .header("Referrer-Policy", "no-referrer")
    if (!req.url.startsWith("/api/") || req.url.startsWith("/api/ocr/")) return
    res.header("Cache-Control", "no-store")
    if (req.url.split("?")[0] === "/api/whatsapp" && whatsapp) return
    const host = req.headers.host ?? ""
    const origin = req.headers.origin
    if (
      !/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(host) ||
      (origin && origin !== "http://" + host && origin !== "https://" + host) ||
      req.headers["sec-fetch-site"] === "cross-site" ||
      req.headers["x-escala"] !== "1"
    )
      return res.code(403).send({ error: "Acesso local obrigatório." })
  })
  app.setErrorHandler((e, _, reply) => {
    if (e instanceof Conflict)
      return reply
        .code(409)
        .send({ error: "Os dados mudaram. A tela foi atualizada. Confira antes de salvar novamente." })
    if (e instanceof Unauthorized) return reply.code(401).send({ error: "Entre novamente para continuar." })
    if (e instanceof BusinessError) return reply.code(400).send({ error: e.message })
    if (e instanceof z.ZodError) {
      const issue = e.issues[0]
      return reply.code(400).send({
        error: /[çãáéíóêú]/.test(issue.message)
          ? issue.message
          : "Confira os campos informados, incluindo datas e valores.",
      })
    }
    if (e instanceof Error && "statusCode" in e && e.statusCode === 413)
      return reply.code(413).send({ error: "Arquivo ou lote muito grande." })
    reply
      .code(500)
      .send({ error: "Não foi possível concluir a operação. Verifique a configuração do servidor." })
  })
  app.get("/api/config", async () => ({
    remote: store.remote,
    url: store.remote ? process.env.SUPABASE_URL : "",
    key: store.remote ? process.env.SUPABASE_PUBLISHABLE_KEY : "",
    ai: aiEnabled(),
    whatsapp,
  }))
  app.get("/api/workspace", async (req) => store.read(await store.user(req.headers.authorization)))
  const version = z.int().nonnegative()
  app.post("/api/commands", async (req) => {
    const user = await store.user(req.headers.authorization)
    const body = z.object({ version, command }).parse(req.body)
    const w = await store.read(user)
    if (w.version !== body.version) throw new Conflict()
    apply(w, body.command)
    await store.write(user, w)
    return w
  })
  app.post("/api/assistant", async (req) => {
    const w = await store.read(await store.user(req.headers.authorization))
    const { question } = z.object({ question: z.string().trim().min(1).max(500) }).parse(req.body)
    return { answer: answer(w, question) }
  })
  app.post("/api/ai", async (req) => {
    const user = await store.user(req.headers.authorization)
    const body = z
      .object({
        version,
        lead: z.uuid().optional(),
        image: z.string().max(6000000).optional(),
        question: z.string().trim().min(1).max(500).optional(),
      })
      .parse(req.body)
    const w = await store.read(user)
    if (w.version !== body.version) throw new Conflict()
    ensure(
      [body.question, body.image, body.lead].filter(Boolean).length === 1,
      "Envie uma pergunta, imagem ou selecione um lead.",
    )
    const result = body.question
      ? await interpret(w, body.question)
      : body.image
        ? await extract(w, body.image)
        : await analyze(w, body.lead!)
    await store.write(user, w)
    return { workspace: w, result }
  })
  const assets: Record<string, string> = {
    "worker.min.js": "tesseract.js/dist/worker.min.js",
    "tesseract-core-lstm.wasm.js": "tesseract.js-core/tesseract-core-lstm.wasm.js",
    "por.traineddata.gz": "@tesseract.js-data/por/4.0.0_best_int/por.traineddata.gz",
  }
  app.get("/api/ocr/:asset", async (req, res) => {
    const { asset } = req.params as { asset: string }
    if (!Object.hasOwn(assets, asset)) return res.code(404).send()
    return res
      .type(asset.endsWith(".js") ? "text/javascript" : "application/octet-stream")
      .send(await readFile(resolve("node_modules", assets[asset])))
  })
  if (!store.remote)
    app.post("/api/reserva", { bodyLimit: 8192 }, async (req) => {
      const { token, student } = z
        .object({ token: z.string().regex(/^[a-f0-9]{64}$/), student: studentForm.optional() })
        .strict()
        .parse(req.body)
      const hash = createHash("sha256").update(token).digest("hex")
      const w = await store.read("local")
      const r = w.reservations?.find((x) => x.hash === hash)
      const l = r && findLead(w, r.lead)
      ensure(
        r && l && canOffer(w, l) && !r.revoked && !r.student && r.expires > Date.now(),
        "Link inválido, expirado ou já utilizado.",
      )
      if (!student) return { course: r.course, org: w.profile.org, price: r.price }
      r.student = student
      r.submitted = timeNow()
      l.revision++
      w.events.unshift({ lead: l.id, at: r.submitted, text: "Cadastro reserva recebido · " + r.course })
      await store.write("local", w)
      return { ok: true }
    })
  if (whatsapp)
    app.register(async (scope) => {
      scope.removeContentTypeParser("application/json")
      scope.addContentTypeParser("application/json", { parseAs: "buffer" }, (_, body, done) =>
        done(null, body),
      )
      scope.get("/api/whatsapp", async (req, res) => {
        const q = req.query as Record<string, string>
        if (q["hub.mode"] === "subscribe" && q["hub.verify_token"] === token)
          return res.type("text/plain").send(q["hub.challenge"])
        return res.code(403).send()
      })
      scope.post("/api/whatsapp", async (req, res) => {
        const body = req.body as Buffer
        if (!verify(body, String(req.headers["x-hub-signature-256"] ?? ""), secret!))
          return res.code(403).send()
        const w = await store.read("local")
        if (receive(w, JSON.parse(body.toString()), number!)) await store.write("local", w)
        return { ok: true }
      })
    })
  if (serve) {
    app.register(staticFiles, { root: resolve("dist/web") })
    app.setNotFoundHandler((req, res) =>
      req.method === "GET" && !req.url.startsWith("/api/") && !req.url.startsWith("/assets/")
        ? res.sendFile("index.html")
        : res.code(404).send({ error: "Rota indisponível." }),
    )
  }
  return app
}
