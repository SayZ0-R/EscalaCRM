import { it, expect } from "vitest"
import { randomUUID, createHmac } from "node:crypto"
import { apply } from "../server/actions"
import { local, Conflict } from "../server/store"
import { appFor } from "../server/api"
import { verify, receive } from "../server/webhook"
import { answer } from "../server/intelligence"
import { empty, phone } from "../shared/model"
import { monthly } from "../shared/finance"
import { today } from "../shared/dates"
import { checkRows, mapping, fromMatrix } from "../shared/imports"
const first = { name: "André Souza", phone: "(11) 91234-5678", email: "teste@exemplo.com" }
const second = { name: "Bia", phone: "31912344321" }
it("aceita o WhatsApp igual ao próprio telefone e mapeia uma coluna única", () => {
  const w = empty()
  apply(w, { type: "lead", data: { ...first, whatsapp: first.phone } })
  expect(w.leads[0].phone).toBe(w.leads[0].whatsapp)
  const rows = fromMatrix([["Ana", "31987654321"]], mapping(["Nome", "WhatsApp"]))
  expect(rows[0]).toMatchObject({ phone: "31987654321", whatsapp: "" })
  expect(checkRows(rows, w.leads)[0].ok).toBe(true)
})
it("distingue o botão Abrir, o número do WhatsApp e o telefone principal", () => {
  const headers = ["Nome completo", "Telefone", "WhatsApp", "Número do WhatsApp"]
  const table = [
    ["Ana", "(91) 91234-5678", "Abrir", "—"],
    ["Bia", "(19) 91234-5678", "Abrir", "37912345678"],
  ]
  const rows = fromMatrix(table, mapping(headers, table))
  expect(checkRows(rows, []).map((r) => r.ok)).toEqual([true, true])
  expect(rows.map((r) => r.whatsapp)).toEqual(["", "37912345678"])
  const plain = fromMatrix(table, mapping(headers.slice(0, 3)))
  expect(plain[0].whatsapp).toBe("")
  expect(checkRows([{ ...rows[0], whatsapp: "123" }], [])[0].status).toBe("WhatsApp inválido")
  expect(checkRows([{ ...rows[0], phone: "123" }], [])[0].status).toBe("Telefone inválido")
})
const person = () => {
  const w = empty()
  apply(w, { type: "lead", data: first })
  return w
}
it("normaliza números nacionais e impede duplicidade entre WhatsApp e telefone", () => {
  const w = person()
  expect(phone("+55 11 91234-5678")).toBe("+5511912345678")
  expect(phone("1133334444")).toBe("+551133334444")
  expect(phone("11abc912345678")).toBe("")
  expect(() => apply(w, { type: "lead", data: { ...second, whatsapp: first.phone } })).toThrow("Telefone")
  expect(() => apply(w, { type: "lead", data: { ...second, email: first.email } })).toThrow("E-mail")
})
it("sinaliza erros, duplicidades e revisões antes da importação", () => {
  const map = mapping(["Aluno", "Celular", "e-mail", "Valor"])
  const rows = fromMatrix(
    [
      ["José", "21912341111", "j@site.com", "1.230,00"],
      ["Bia", "21912341111", "", ""],
      ["Ana", first.phone, "", ""],
      ["João", "21912343344", "errado", ""],
      ["Ana", "41934567890", first.email, ""],
    ],
    map,
  )
  const result = checkRows(rows, person().leads)
  expect(result.map((r) => r.ok)).toEqual([true, false, false, false, true])
  expect(result[0].data?.value).toBe(123000)
  expect(result[4].review).toContain("E-mail")
  rows[0].selected = false
  expect(checkRows(rows, [])[1].ok).toBe(true)
})
it("desfaz apenas contatos intactos do lote", () => {
  const w = person()
  apply(w, {
    type: "import",
    rows: [second, { ...second, phone: "31987766554" }],
    file: "in.csv",
    detected: 2,
    duplicates: 0,
    invalid: 0,
    review: 0,
  })
  const edited = w.leads[0]
  apply(w, { type: "message", lead: edited.id, incoming: true, body: "Retornar amanhã" })
  apply(w, { type: "undo", id: w.imports[0].id })
  expect(w.imports[0].undone).toBe(1)
  expect(w.leads.map((x) => x.id)).toContain(edited.id)
  expect(w.leads).toHaveLength(2)
})
it("não permite venda pelo funil sem confirmação, bloqueia duplicação e reverte estorno", () => {
  const w = person(),
    lead = w.leads[0].id,
    period = today().slice(0, 7)
  const data = {
    lead,
    status: "Confirmada" as const,
    price: 1944000,
    course: "Elétrica",
    date: today(),
    method: "Pix" as const,
  }
  expect(() => apply(w, { type: "move", ids: [lead], stage: "won" })).toThrow()
  apply(w, { type: "sale", data })
  expect(w.leads[0].stage).toBe("won")
  expect(() => apply(w, { type: "sale", data })).toThrow()
  apply(w, { type: "sale", additional: true, data: { ...data, price: 81000 } })
  expect(monthly(w.sales, w.rules, period).earned).toBe(202500)
  expect(answer(w, "Quanto falta para a comissão?")).toContain("máxima")
  apply(w, { type: "sale", id: w.sales[0].id, data: { ...data, price: 81000, status: "Estornada" } })
  expect(monthly(w.sales, w.rules, period).earned).toBe(136080)
  expect(w.leads[0].stage).toBe("won")
  expect(w.sales).toHaveLength(2)
  expect(w.events[0].before?.total).toBe(81000)
})
it("não permite retroagir regras nem excluir etapas em uso", () => {
  const w = person()
  expect(() =>
    apply(w, { type: "rule", data: { since: "2000-01", tiers: [{ from: 0, rate: 10 }] } }),
  ).toThrow()
  apply(w, { type: "move", ids: [w.leads[0].id], stage: "interest" })
  expect(() => apply(w, { type: "stages", data: w.stages.filter((s) => s.id !== "interest") })).toThrow()
})
it("confere assinatura e não duplica mensagens do webhook", () => {
  const raw = Buffer.from("abc")
  const sign = "sha256=" + createHmac("sha256", "token").update(raw).digest("hex")
  expect(verify(raw, sign, "token")).toBe(true)
  expect(verify(raw, sign, "outra")).toBe(false)
  const w = person()
  const body = {
    entry: [
      {
        changes: [
          {
            value: {
              metadata: { phone_number_id: "123" },
              messages: [{ id: "msg", from: "5511912345678", text: { body: "Olá" } }],
            },
          },
        ],
      },
    ],
  }
  expect(receive(w, body, "outra")).toBe(0)
  expect(receive(w, body, "123")).toBe(1)
  expect(receive(w, body, "123")).toBe(0)
})
it("rejeita gravações concorrentes e isola identificadores", async () => {
  const db = local(":memory:")
  try {
    const a = await db.read("a"),
      b = await db.read("a")
    apply(a, { type: "lead", data: first })
    await db.write("a", a)
    await expect(db.write("a", b)).rejects.toThrow(Conflict)
    expect((await db.read("b")).leads).toHaveLength(0)
  } finally {
    db.close()
  }
})
it("API bloqueia origem externa, valida versões e não salva lotes pela metade", async () => {
  const db = local(":memory:"),
    app = appFor(db),
    headers = { "x-escala": "1" }
  try {
    const post = (command: unknown, version = 0) =>
      app.inject({ method: "POST", url: "/api/commands", headers, payload: { version, command } })
    expect(
      (
        await app.inject({
          url: "/api/workspace",
          headers: { ...headers, origin: "https://externo.invalid" },
        })
      ).statusCode,
    ).toBe(403)
    expect(
      (
        await post({
          type: "import",
          rows: [first, first],
          file: "teste",
          detected: 2,
          duplicates: 0,
          invalid: 0,
          review: 0,
        })
      ).statusCode,
    ).toBe(400)
    expect((await db.read("local")).leads).toHaveLength(0)
    expect((await post({ type: "lead", data: first })).statusCode).toBe(200)
    expect((await post({ type: "delete", id: randomUUID() })).statusCode).toBe(409)
    expect((await post({ type: "move", ids: [randomUUID()], stage: "lost" }, 1)).statusCode).toBe(400)
  } finally {
    await app.close()
  }
})
