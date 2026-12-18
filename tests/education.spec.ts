import { test, expect } from "@playwright/test"
import { fillRegistration } from "./studentFields"
test("catálogo por imagem local, proposta, resposta, matrícula e venda", async ({
  page,
  request,
  context,
}) => {
  test.setTimeout(90000)
  const headers = { "X-Escala": "1" }
  const read = async () => (await request.get("/api/workspace", { headers })).json()
  const w = await read()
  expect(
    (
      await request.post("/api/commands", {
        headers,
        data: {
          version: w.version,
          command: {
            type: "lead",
            data: { name: "Aluna Exemplo", phone: "11938381010", course: "Enfermagem" },
          },
        },
      })
    ).ok(),
  ).toBeTruthy()
  await page.goto("/cursos")
  const shot = await page.evaluate(() => {
    const canvas = document.createElement("canvas")
    canvas.width = 850
    canvas.height = 180
    const ctx = canvas.getContext("2d")!
    ctx.fillStyle = "white"
    ctx.fillRect(0, 0, 850, 180)
    ctx.fillStyle = "black"
    ctx.font = "48px Arial"
    ctx.fillText("Enfermagem R$ 900,00", 40, 104)
    return canvas.toDataURL().split(",")[1]
  })
  await page
    .locator("input[type=file]")
    .setInputFiles({ name: "teste.png", mimeType: "image/png", buffer: Buffer.from(shot, "base64") })
  await expect(page.getByLabel("Curso 1", { exact: true })).toHaveValue(/Enfermagem/i, { timeout: 35000 })
  await page.getByLabel("Curso 1", { exact: true }).fill("Enfermagem")
  await page.getByLabel("Preço 1").fill("900,00")
  await page.screenshot({ path: "test-results/catalogo.png" })
  await page.getByText("Confirmar atualização").click()
  await expect(page.getByText("Catálogo · 1")).toBeVisible()
  await page.keyboard.press("Control+k")
  await page.getByPlaceholder("Nome, telefone, curso ou página").fill("Aluna Exemplo")
  await page.keyboard.press("Enter")
  await page.getByText("Gerar proposta comercial").click()
  await expect(page.getByLabel("Preço original")).toHaveValue("900,00")
  await page.getByLabel("Desconto da proposta").fill("10")
  await expect(page.getByLabel("Valor negociado (R$)")).toHaveValue("810,00")
  await page.getByLabel("Valor negociado (R$)").fill("810")
  await page.getByLabel("Parcelas").fill("12")
  await page.getByText("Gerar imagem").click()
  const download = page.waitForEvent("download")
  await page.getByText("Baixar imagem").click()
  await (await download).saveAs("test-results/proposta.png")
  await page.getByText("Gerar cadastro reserva").click()
  await expect(page.getByLabel("Preço combinado")).toHaveValue("810,00")
  await page.getByRole("button", { name: "Gerar reserva", exact: true }).click()
  const link = await page.getByLabel("Link de teste").inputValue()
  const token = link.split("#")[1]
  const preflight = await request.post("/api/reserva", { headers, data: { token } })
  expect(await preflight.json()).toEqual({ course: "Enfermagem", org: w.profile.org, price: 81000 })
  const student = await context.newPage()
  await student.setViewportSize({ width: 390, height: 844 })
  await student.goto(link)
  await expect(student.getByText("Enfermagem")).toBeVisible()
  await student.getByLabel("Nome completo").fill("Aluna Exemplo")
  await student.getByLabel("Número de telefone").fill("11938381010")
  await student.getByLabel("E-mail").fill("aluna@example.invalid")
  await fillRegistration(student)
  await student.getByRole("checkbox").check()
  await student.screenshot({ path: "test-results/aluno.png", fullPage: true })
  const response = student.waitForResponse((r) => r.url().endsWith("/api/reserva"))
  await student.getByText("Enviar cadastro").click()
  const sent = await response
  await expect(student.getByText("Cadastro enviado")).toBeVisible()
  expect(
    (await request.post("/api/reserva", { headers, data: sent.request().postDataJSON() })).status(),
  ).toBe(400)
  await page.goto("/reservas")
  await page.getByText("Criar matrícula", { exact: true }).click()
  await page.getByText("Confirmar", { exact: true }).click()
  await expect(page.getByText("Matrícula registrada", { exact: true }).first()).toBeVisible()
  const state = await read()
  expect(state.reservations[0].enrolled).toBeTruthy()
  expect(state.sales.length).toBe(w.sales.length)
  await page.getByText("Ver ficha").click()
  await page.getByRole("dialog").getByText("Registrar venda").click()
  await expect(page.getByLabel("Parcelas")).toHaveValue("12")
  await expect(page.locator("input[name=received]")).toHaveCount(0)
  await page.getByRole("dialog").getByText("Registrar venda").click()
  await expect(page.getByRole("dialog")).toHaveCount(0)
  expect((await read()).sales[0]).toMatchObject({ total: 81000, received: 0, course: "Enfermagem" })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/cursos")
  await expect(page.getByText("Catálogo · 1")).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
})
