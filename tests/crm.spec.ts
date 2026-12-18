import { test, expect, type Page } from "@playwright/test"
import { today } from "../shared/dates"
test("Vite preserva a origem em consultas e gravações pelo proxy local", async ({ page }) => {
  page.on("pageerror", (e) => console.error(e.message))
  page.on("response", (r) => {
    if (!r.ok()) console.error(r.status(), r.url())
  })
  await page.goto("http://127.0.0.1:4324/configuracoes")
  await expect(page.getByRole("heading", { name: "Configurações", exact: true })).toBeVisible({
    timeout: 15000,
  })
  const org = page.getByRole("textbox", { name: "Organização" })
  await org.fill("Organização de teste")
  await page.getByRole("button", { name: "Salvar perfil" }).click()
  await expect(page.getByText("Alterações salvas")).toBeVisible()
  await page.goto("/configuracoes")
  await expect(org).toHaveValue("Organização de teste")
})
const click = (page: Page, name: string) => page.getByRole("button", { name, exact: true }).first().click()
async function screen(page: Page, name: string) {
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: "test-results/" + name + ".png", animations: "disabled", fullPage: true })
}
test("cadastro, venda, meta, estorno, agenda e persistência", async ({ page }) => {
  const errors: string[] = []
  page.on("pageerror", (e) => errors.push(e.message))
  await page.goto("/")
  await expect(page.getByRole("heading", { name: "Visão geral" })).toBeVisible()
  await screen(page, "inicio")
  await click(page, "Ação rápida")
  await click(page, "Novo lead")
  await page.getByLabel("Nome completo").fill("Amanda Vieira")
  await page.getByRole("textbox", { name: "Telefone", exact: true }).fill("(11) 98765-4389")
  await page.getByLabel("Curso de interesse").fill("Eletrotécnica")
  await page.getByLabel("Valor da proposta (R$)").fill("19440")
  await click(page, "Cadastrar lead")
  await expect(page.getByRole("dialog")).toHaveCount(0)
  await click(page, "Nova venda")
  await page.getByRole("combobox", { name: "Cliente", exact: true }).selectOption({ index: 1 })
  await expect(page.getByLabel("Valor original (R$)")).toHaveValue("19440,00")
  await page.getByRole("dialog").getByText("Registrar venda").click()
  await expect(page.getByText(/1\.360,80/).first()).toBeVisible()
  await click(page, "Definir meta")
  await page.getByLabel("Faturamento mensal (R$)").fill("30000")
  await click(page, "Salvar")
  await expect(page.getByText("64,8%")).toBeVisible()
  await page.keyboard.press("Control+k")
  await expect(page.getByPlaceholder("Nome, telefone, curso ou página")).toBeFocused()
  await page.keyboard.type("Amanda")
  await expect(page.getByRole("dialog").getByText("Amanda Vieira")).toBeVisible()
  await page.keyboard.press("Enter")
  await expect(page.getByRole("dialog", { name: "Detalhes do lead" })).toBeVisible()
  await click(page, "Agendar")
  await click(page, "Agendar")
  await expect(page.getByRole("dialog")).toHaveCount(0)
  await page.reload()
  await expect(page.getByText(/1\.360,80/).first()).toBeVisible()
  await page.goto("/comissoes")
  await page.getByPlaceholder("Ex. 810,00").fill("810,00")
  await expect(page.getByText(/664,20/)).toBeVisible()
  await screen(page, "comissoes")
  await page.goto("/vendas")
  await click(page, "Editar venda")
  await page.getByRole("combobox", { name: "Situação da venda", exact: true }).selectOption("Estornada")
  await click(page, "Salvar venda")
  await click(page, "Confirmar")
  await expect(page.getByRole("table").getByText("Estornada")).toBeVisible()
  await page.goto("/")
  await expect(page.locator(".metric").first()).toContainText("0,00")
  expect(errors).toEqual([])
})
test("importar CSV, corrigir, exportar XLSX, reabrir e desfazer sem excluir edições", async ({ page }) => {
  await page.goto("/importar")
  const csv =
    "Nome;Telefone;Curso\nBruno Costa;21992345678;Mecânica\nDaniela Braga;abc;Administração\nRepetido;21992345678;Teste"
  const upload = page.locator('input[type="file"]')
  await upload.setInputFiles({ name: "lista.csv", mimeType: "text/csv", buffer: Buffer.from(csv) })
  await expect(page.getByText("1 duplicados")).toBeVisible()
  await page.getByLabel("Telefone 2", { exact: true }).fill("11912344321")
  await click(page, "Importar 2 lead(s)")
  await expect(page.getByText(/2 importados/)).toBeVisible()
  await page.goto("/leads")
  const download = page.waitForEvent("download")
  await click(page, "XLSX")
  const file = await download
  await page.getByText("Bruno Costa").click()
  await click(page, "Editar")
  await page.getByLabel("Nome completo").fill("Bruno Costa Lima")
  await click(page, "Salvar alterações")
  await expect(page.getByText("Detalhes do lead")).toBeVisible()
  await page.goto("/importar")
  await upload.setInputFiles({
    name: "leads.xlsx",
    mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    buffer: await (await import("node:fs/promises")).readFile(await file.path()),
  })
  await expect(page.getByText(/\d+ duplicados/).first()).toBeVisible()
  await click(page, "Escolher outro arquivo")
  await click(page, "Desfazer")
  await click(page, "Confirmar")
  await expect(page.getByText(/1 removido/)).toBeVisible()
  await page.goto("/leads")
  await expect(page.getByText("Bruno Costa Lima")).toBeVisible()
  await expect(page.getByText("Daniela Braga")).toHaveCount(0)
})
test("movimentação no funil, confirmação obrigatória e registro de mensagens", async ({ page }) => {
  await page.goto("/leads")
  await click(page, "Novo lead")
  await page.getByLabel("Nome completo").fill("Bianca Ramos")
  await page.getByRole("textbox", { name: "Telefone", exact: true }).fill("21990122344")
  await page.getByLabel("Curso de interesse").fill("Design")
  await click(page, "Cadastrar lead")
  await expect(page.getByRole("dialog")).toHaveCount(0)
  await page.goto("/funil")
  const select = page.getByRole("combobox", { name: "Etapa de Bianca Ramos" })
  await select.selectOption("interest")
  await expect(select).toHaveValue("interest")
  await select.selectOption("won")
  await expect(page.getByRole("dialog", { name: "Nova venda" })).toBeVisible()
  await click(page, "Cancelar")
  await expect(select).toHaveValue("interest")
  await select.selectOption("lost")
  await page.getByLabel("Motivo da perda (opcional)").fill("Prazo")
  await click(page, "Confirmar perda")
  await expect(select).toHaveValue("lost")
  await page.getByText("Bianca Ramos").click()
  await click(page, "Conversas")
  await page.getByPlaceholder("Cole ou digite a mensagem").fill("Retorne no próximo semestre.")
  await click(page, "Registrar mensagem")
  await expect(page.getByText("Retorne no próximo semestre.")).toBeVisible()
  await page.keyboard.press("Escape")
  await page.goto("/assistente")
  await page.getByLabel("Pergunta").fill("Quais vendas foram perdidas?")
  await click(page, "Consultar")
  await expect(page.getByText(/Bianca Ramos.*Prazo/)).toBeVisible()
})
test("bloqueia uma edição antiga mesmo após mudança em outra sessão", async ({ page, request }) => {
  const headers = { "x-escala": "1" }
  const state = await (await request.get("/api/workspace", { headers })).json()
  const res = await request.post("/api/commands", {
    headers,
    data: {
      version: state.version,
      command: { type: "lead", data: { name: "Laura Sampaio", phone: "11985672543" } },
    },
  })
  const result = await res.json(),
    lead = result.leads[0]
  await page.goto("/leads")
  await page.getByText(lead.name).first().click()
  await click(page, "Editar")
  await page.getByLabel("Nome completo").fill("Laura antiga")
  const updated = await request.post("/api/commands", {
    headers,
    data: {
      version: result.version,
      command: { type: "lead", id: lead.id, data: { ...lead, name: "Laura atualizada" } },
    },
  })
  expect(updated.ok()).toBeTruthy()
  await click(page, "Salvar alterações")
  await expect(page.getByText(/Os dados mudaram/)).toBeVisible()
  await expect(page.getByText("Laura atualizada")).toBeVisible()
  await expect(page.getByText("Laura antiga")).toHaveCount(0)
})
test("rotas, painel preenchido e visualização móvel", async ({ page, request }) => {
  const errors: string[] = []
  page.on("pageerror", (e) => errors.push(e.message))
  const headers = { "x-escala": "1" }
  let w = await (await request.get("/api/workspace", { headers })).json()
  async function apply(command: unknown) {
    const response = await request.post("/api/commands", { headers, data: { command, version: w.version } })
    expect(response.ok(), await response.text()).toBeTruthy()
    w = await response.json()
  }
  const month = today().slice(0, 7)
  await apply({ type: "profile", name: "Lucas Martins", org: "Escala Educação" })
  await apply({
    type: "goals",
    data: { period: month, revenue: 3000000, annual: 30000000, commission: 300000 },
  })
  const names = [
    "Marina França",
    "Isabela Martins",
    "Pedro Dias",
    "Paula Reis",
    "Ana Clara",
    "Karina Freire",
    "Thiago Souza",
    "Laura Gomes",
    "Rafael Alves",
    "Henrique Lima",
    "Joana Alves",
    "Samuel Cruz",
    "Bruna Silva",
    "Lucas Almeida",
    "Carla Mendes",
    "Felipe Silva",
  ]
  const courses = ["Eletrotécnica", "Enfermagem", "Administração", "Segurança do Trabalho"]
  for (let i = 0; i < names.length; i++) {
    const course = courses[i % 4]
    await apply({
      type: "lead",
      data: { name: names[i], phone: "319988776" + (10 + i), course, value: 125000, temperature: "Morno" },
    })
    const id = w.leads[0].id
    if (i < 13)
      await apply({
        type: "sale",
        data: {
          lead: id,
          course,
          price: [140000, 98000, 192000, 84000, 160000, 65000, 184000, 198000][i % 8],
          method: "Pix",
          status: "Confirmada",
          date: month + "-" + String(Math.min(i + 1, Number(today().slice(-2)))).padStart(2, "0"),
        },
      })
    else
      await apply({
        type: "task",
        data: {
          lead: id,
          kind: "Follow-up",
          title: "Retomar proposta",
          when: today() + "T" + (i + 1) + ":00",
        },
      })
  }
  await page.goto("/")
  await expect(page.getByText(/Lucas Martins/).first()).toBeAttached()
  await screen(page, "painel")
  await page.setViewportSize({ width: 390, height: 844 })
  await screen(page, "celular")
  for (const path of [
    "/",
    "/leads",
    "/funil",
    "/agenda",
    "/oportunidades",
    "/vendas",
    "/financeiro",
    "/comissoes",
    "/metas",
    "/cursos",
    "/reservas",
    "/assistente",
    "/conversas",
    "/follow-ups",
    "/importar",
    "/configuracoes",
    "/integracoes",
  ]) {
    await page.goto(path)
    await expect(page.locator("h1")).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(390)
  }
  await click(page, "Abrir menu")
  await page.getByRole("link", { name: "Configurações" }).click()
  await click(page, "Usar tema claro")
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/leads")
  await expect(page.locator("tbody")).toBeVisible()
  await screen(page, "leads-claro")
  expect(errors).toEqual([])
})
