import { test, expect } from "@playwright/test"
import { fillRegistration } from "./studentFields"

test("reserva pela página, preço combinado, resposta do aluno e confirmação manual", async ({
  page,
  request,
  context,
}) => {
  const headers = { "X-Escala": "1" }
  const read = async () => (await request.get("/api/workspace", { headers })).json()
  const before = await read()
  const data = { name: "Aluno de Demonstração", phone: "11934278501" }
  const created = await request.post("/api/commands", {
    headers,
    data: { version: before.version, command: { type: "lead", data } },
  })
  expect(created.ok()).toBe(true)
  const lead = (await read()).leads.find((l: { name: string }) => l.name === data.name)
  await page.goto("/reservas")
  await page.getByRole("button", { name: "Gerar reserva de matrícula" }).click()
  const modal = page.getByRole("dialog")
  await modal.getByRole("combobox", { name: "Lead", exact: true }).selectOption(lead.id)
  await modal.getByPlaceholder("Buscar curso ou certificadora").fill("Marketing · Sequencial · FAMAR")
  await modal.getByLabel("Preço combinado").fill("1.250,50")
  await modal.getByRole("button", { name: "Gerar reserva", exact: true }).click()
  const link = await modal.getByLabel("Link de teste").inputValue()
  expect(link).toMatch(/^http:\/\/127\.0\.0\.1:4323\/reserva#[a-f0-9]{64}$/)
  const popup = context.waitForEvent("page")
  await modal.getByText("Testar formulário").click()
  const student = await popup
  await student.setViewportSize({ width: 390, height: 844 })
  await expect(student.getByText("Marketing · Sequencial · FAMAR")).toBeVisible()
  await expect(student.getByText(/1\.250,50/)).toBeVisible()
  await student.getByLabel("Nome completo").fill(data.name)
  await student.getByLabel("Número de telefone").fill(data.phone)
  await student.getByLabel("E-mail").fill("demo@example.invalid")
  await fillRegistration(student)
  await student.getByRole("checkbox").check()
  await student.getByText("Enviar cadastro").click()
  await expect(student.getByText("Cadastro enviado")).toBeVisible()
  await page.reload()
  await expect(page.getByText("demo@example.invalid", { exact: false })).toBeVisible()
  await page.getByText("Ver dados da inscrição").first().click()
  await expect(page.getByText("RG-TESTE").first()).toBeVisible()
  const after = await read()
  expect(after.reservations[0]).toMatchObject({
    price: 125050,
    lead: lead.id,
    student: {
      name: data.name,
      cpf: "00000000000",
      rg: "RG-TESTE",
      issuer: "SSP/SP",
      birthDate: "2000-02-28",
      birthState: "SP",
      birthCity: "Campinas",
      civilStatus: "Solteiro(a)",
      father: "Pai Exemplo",
      mother: "Mãe Exemplo",
      address: "Rua Exemplo, 123, Campinas, SP",
      zip: "00000000",
    },
  })
  expect(after.reservations[0].enrolled).toBeUndefined()
  expect(after.sales).toHaveLength(before.sales.length)
})
