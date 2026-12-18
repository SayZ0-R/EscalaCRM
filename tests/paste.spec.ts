import { test, expect } from "@playwright/test"

test("colar células, revisar duplicados e criar leads", async ({ page, request }) => {
  await page.goto("/importar")
  const box = page.locator("#sheet-paste")
  await box.waitFor()
  await page.evaluate(() => {
    const clipboardData = new DataTransfer()
    clipboardData.setData(
      "text/plain",
      "Nome\tWhatsApp\tCurso\r\nAna Teste\t11976541234\tExcel\r\nAna Repetida\t11976541234\tExcel\r\nBia Teste\t21912345678\tInglês",
    )
    window.dispatchEvent(new ClipboardEvent("paste", { clipboardData }))
  })
  await page.getByText("Analisar dados").click()
  await expect(page.getByLabel("Curso 3", { exact: true })).toHaveValue("Inglês")
  await expect(page.getByText("Telefone repetido", { exact: true })).toBeVisible()
  await page.getByRole("button", { name: "Importar 2 lead(s)" }).click()
  await expect(box).toHaveValue("")
  const workspace = await request.get("/api/workspace", { headers: { "X-Escala": "1" } })
  const { leads } = await workspace.json()
  expect(leads.map((l: { name: string }) => l.name)).toEqual(
    expect.arrayContaining(["Ana Teste", "Bia Teste"]),
  )
  expect(leads.some((l: { name: string }) => l.name === "Ana Repetida")).toBe(false)
  await box.fill("31998765432\tCarla Teste\n41987654321\tDani Teste\tdani@example.com")
  await page.getByText("Analisar dados").click()
  await expect(page.getByLabel("Nome 1", { exact: true })).toHaveValue("Carla Teste")
  await expect(page.getByLabel("E-mail 2", { exact: true })).toHaveValue("dani@example.com")
})
