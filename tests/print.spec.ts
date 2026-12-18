import { test, expect } from "@playwright/test"
test("OCR de leads sem IA exige revisão", async ({ page }) => {
  const requests: string[] = []
  page.on("request", (r) => {
    if (r.url().includes("/api/ai") || new URL(r.url()).origin !== "http://127.0.0.1:4323")
      requests.push(r.url())
  })
  await page.goto("/importar")
  const shot = await page.evaluate(() => {
    const canvas = document.createElement("canvas")
    canvas.width = 950
    canvas.height = 220
    const ctx = canvas.getContext("2d")!
    ctx.fillStyle = "white"
    ctx.fillRect(0, 0, 950, 220)
    ctx.fillStyle = "black"
    ctx.font = "42px Arial"
    ctx.fillText("Ana Silva (11) 98765-4321", 35, 80)
    ctx.fillText("Bruno Lima (21) 99876-5432", 35, 160)
    return canvas.toDataURL().split(",")[1]
  })
  await page
    .locator("input[type=file]")
    .setInputFiles({ name: "teste.png", mimeType: "image/png", buffer: Buffer.from(shot, "base64") })
  await page.getByText("Ler print com OCR gratuito").click()
  await expect(page.getByLabel("Nome 1", { exact: true })).toHaveValue("Ana Silva", { timeout: 30000 })
  await expect(page.getByLabel("Telefone 2", { exact: true })).toHaveValue(/99876-5432/)
  const button = page.getByRole("button", { name: "Importar 2 lead(s)" })
  await expect(button).toBeDisabled()
  await page.getByText("Revisei os alertas e confirmo os dados.").click()
  await expect(button).toBeEnabled()
  expect(requests).toEqual([])
})
