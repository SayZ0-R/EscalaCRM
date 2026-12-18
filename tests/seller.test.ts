import { createHash } from "node:crypto"
import { local } from "../server/store"
import { appFor } from "../server/api"
import { it, expect } from "vitest"
import { apply } from "../server/actions"
import { answer, lookup } from "../server/intelligence"
import { empty, priorities } from "../shared/model"
import { today } from "../shared/dates"
import { totals } from "../shared/finance"
it("mantém ofertas distintas por certificadora e tipo, sem perder preços anteriores", () => {
  const w = empty()
  apply(w, { type: "catalog", rows: [{ name: "Marketing", price: 50000 }] })
  const rows = [
    { name: "Marketing", track: "Técnico", certifier: "SEI" },
    { name: "Marketing", track: "Sequencial", certifier: "FAMAR", hours: 1620 },
  ] as const
  apply(w, { type: "catalog", rows: [...rows] })
  apply(w, { type: "catalog", rows: [{ ...rows[1], price: 90000 }] })
  expect(w.courses).toEqual([{ name: "Marketing", price: 50000 }, rows[0], { ...rows[1], price: 90000 }])
})
it("rejeita link substituído, revogado ou expirado e não mistura cadastros", async () => {
  const store = local(":memory:")
  const app = appFor(store)
  try {
    const w = await store.read("local")
    apply(w, { type: "lead", data: { name: "Contato Teste", phone: "11988881111" } })
    const lead = w.leads[0].id
    const invite = (character: string, course = "Marketing") =>
      apply(w, {
        type: "invite",
        lead,
        course,
        hash: createHash("sha256").update(character.repeat(64)).digest("hex"),
      })
    invite("a")
    invite("b")
    invite("c", "Mecânica")
    w.reservations![0].expires = Date.now() - 1
    apply(w, { type: "revoke", id: w.reservations![1].id })
    await store.write("local", w)
    for (const token of ["a", "b", "c", "d"]) {
      const response = await app.inject({
        method: "POST",
        url: "/api/reserva",
        headers: { "X-Escala": "1" },
        payload: { token: token.repeat(64) },
      })
      expect(response.statusCode).toBe(400)
      expect(response.body).not.toContain("Contato Teste")
    }
    expect((await store.read("local")).version).toBe(1)
  } finally {
    await app.close()
  }
})
function setup() {
  const w = empty()
  apply(w, { type: "lead", data: { name: "Aluno Teste", phone: "11988881111", course: "Curso teste" } })
  const lead = w.leads[0].id
  const sale = {
    lead,
    price: 1944000,
    course: "Curso teste",
    status: "Confirmada" as const,
    method: "Pix" as const,
    date: today(),
  }
  return { w, lead, sale }
}
it("calcula o alvo de 10% sem simular venda de dez reais", () => {
  const { w, sale } = setup()
  apply(w, { type: "sale", data: sale })
  expect(answer(w, "Quanto preciso vender para atingir 10% de comissão?")).toContain("560,00")
  expect(w.sales).toHaveLength(1)
})
it("entende quantidade por extenso, número e plano simulado", () => {
  const { w } = setup()
  const q = "Se eu vender mais cinco cursos de 810 reais, quanto vou receber?"
  for (const s of [
    answer(w, q),
    answer(w, "Simular 5 cursos de 810 reais"),
    lookup(w, q, { tool: "simulateCommission", filter: "" }),
  ]) {
    expect(s).toContain("4.050,00")
    expect(s).toContain("202,50")
  }
})
it("não lança recebimentos e mantém a pendência de outra venda", () => {
  const { w, sale } = setup()
  expect(() => apply(w, { type: "sale", data: { ...sale, received: 500 } })).toThrow()
  apply(w, { type: "sale", data: sale })
  expect(totals(w.sales)).toMatchObject({ revenue: 1944000, received: 0, pending: 0 })
  apply(w, { type: "sale", additional: true, data: { ...sale, status: "Pendente", course: "Outro curso" } })
  expect(w.leads[0].stage).toBe("waiting")
  expect(totals(w.sales).count).toBe(1)
})
it("protege a recusa e não sugere destinatário alternativo", () => {
  const { w, lead } = setup()
  expect(answer(w, "Gere mensagem para Cliente inexistente")).not.toContain("Aluno")
  apply(w, { type: "message", lead, incoming: true, body: "Por favor, não me contate mais." })
  expect(priorities(w)).toHaveLength(0)
  expect(() => apply(w, { type: "invite", lead, hash: "a".repeat(64), course: "Curso" })).toThrow()
  expect(() =>
    apply(w, {
      type: "quote",
      lead,
      data: { course: "Curso", price: 100, discount: 0, percent: false, parts: 1 },
    }),
  ).toThrow()
})
it("atualiza preço por nome sem duplicar e preserva preço se omitido", () => {
  const { w } = setup()
  for (const row of [
    { name: "Mecânica", price: 81000 },
    { name: "Mecanica", price: 90000 },
    { name: "Mecânica" },
  ])
    apply(w, { type: "catalog", rows: [row] })
  expect(w.courses).toEqual([{ name: "Mecânica", price: 90000 }])
})
it("matrícula exige resposta e confirmação única, sem gerar venda", () => {
  const { w, lead } = setup()
  apply(w, { type: "invite", lead, hash: "b".repeat(64), course: "Curso" })
  const r = w.reservations![0]
  const cmd = { type: "enroll" as const, id: r.id }
  expect(() => apply(w, cmd)).toThrow()
  r.student = {
    name: "Aluno Teste",
    phone: "+5511988881111",
    email: "teste@example.invalid",
    city: "São Paulo",
    education: "Médio",
    consent: true,
  }
  apply(w, cmd)
  expect(() => apply(w, cmd)).toThrow()
  expect(w.sales).toHaveLength(0)
})
