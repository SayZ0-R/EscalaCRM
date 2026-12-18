import { expect, test } from "@playwright/test"

test("separa origem de contato e certificadora de curso na revisão", async ({ page }) => {
  await page.goto("/importar")
  await page
    .locator("#sheet-paste")
    .fill("Nome\tTelefone\nRita Lima\t11987654321\nOrigem do lead\tInstagram")
  await page.getByText("Analisar dados").click()
  await expect(page.getByLabel("Origem 1", { exact: true })).toHaveValue("Instagram")
  await expect(page.getByLabel("Nome 2", { exact: true })).toHaveCount(0)
  await page.goto("/cursos")
  await page
    .getByPlaceholder("Digite ou cole seus cursos…")
    .fill("Certificadora: Alfa\nExcel R$ 450,00\nA definir")
  await page.getByText("Enviar lista").click()
  await expect(page.getByLabel("Curso 1", { exact: true })).toHaveValue("Excel")
  await expect(page.getByLabel("Curso 2", { exact: true })).toHaveCount(0)
  await page.getByText("Incluir como curso").click()
  await expect(page.getByLabel("Curso 2", { exact: true })).toHaveValue("A definir")
})
