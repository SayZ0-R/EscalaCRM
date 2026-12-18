import { afterEach, it, expect, vi } from "vitest"
import { empty } from "../shared/model"
import { apply } from "../server/actions"
import { analyze, extract, interpret, lookup } from "../server/intelligence"

function mockResponses(result: unknown) {
  vi.stubEnv("OPENAI_API_KEY", "chave-de-teste")
  vi.stubEnv("OPENAI_MODEL", "modelo-simulado")
  const mock = vi.fn(async (_url: unknown, options: RequestInit) => {
    const body = JSON.parse(String(options.body))
    expect(body.store).toBe(false)
    expect(body.text.format.type).toBe("json_schema")
    return Response.json({
      id: "resp_1",
      object: "response",
      status: "completed",
      output: [
        {
          type: "message",
          id: "msg_1",
          role: "assistant",
          status: "completed",
          content: [{ type: "output_text", text: JSON.stringify(result), annotations: [] }],
        },
      ],
      usage: { input_tokens: 20, output_tokens: 10, total_tokens: 30 },
    })
  })
  vi.stubGlobal("fetch", mock)
  return mock
}
afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})
function setup() {
  const w = empty()
  apply(w, { type: "lead", data: { name: "Nome reservado", phone: "11912345678" } })
  return w
}
it("restringe o roteamento à pergunta e faz o cálculo localmente", async () => {
  const w = setup()
  const mock = mockResponses({ tool: "simulateCommission", filter: "" })
  expect(await interpret(w, "Simular R$ 20.000,00")).toContain("2.000,00")
  const payload = String(mock.mock.calls[0][1].body)
  expect(payload).not.toContain("Nome reservado")
  expect(payload).not.toContain("11912345678")
  expect(lookup(w, "Buscar Maria", { tool: "getLeadDetails", filter: "José" })).toContain(
    "confirmar o filtro",
  )
  expect(w.usage).toEqual({ input: 20, output: 10 })
})
it("valida a extração sem cadastrar contatos e sem manter o print no estado", async () => {
  const w = empty()
  const rows = [
    {
      name: "Teste",
      phone: "",
      email: "",
      city: "",
      course: "Enfermagem",
      source: "",
      review: "Telefone ilegível",
    },
  ]
  mockResponses({ rows })
  const image = "data:image/png;base64,ZmFrZQ=="
  expect(await extract(w, image)).toEqual(rows)
  expect(w.leads).toHaveLength(0)
  expect(JSON.stringify(w)).not.toContain(image)
})
it("filtra evidências inexistentes e invalida o cache após nova mensagem", async () => {
  const w = setup(),
    lead = w.leads[0].id
  apply(w, { type: "message", lead, incoming: true, body: "Tenho uma dúvida." })
  const mock = mockResponses({
    summary: "Resumo",
    score: 99,
    temperature: "Quente",
    intention: "",
    objections: [],
    positive: [],
    negative: [],
    product: "",
    budget: "",
    returnDate: "",
    action: "",
    suggestion: "Olá",
    confidence: "Alta",
    evidence: ["Vou comprar"],
  })
  expect(await analyze(w, lead)).toMatchObject({ evidence: [], score: null, confidence: "Baixa" })
  await analyze(w, lead)
  expect(mock).toHaveBeenCalledTimes(1)
  apply(w, { type: "message", lead, incoming: true, body: "Vou comprar" })
  expect(await analyze(w, lead)).toMatchObject({ evidence: ["Vou comprar"], score: 99 })
  expect(mock).toHaveBeenCalledTimes(2)
})
