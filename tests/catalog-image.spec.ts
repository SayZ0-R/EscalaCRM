import { test, expect } from "@playwright/test"
test("catálogo completo de quatro colunas", async ({ page }) => {
  const file = process.env.CATALOG_IMAGE
  test.skip(!file, "Informe CATALOG_IMAGE para validar o encarte local")
  test.setTimeout(180000)
  await page.goto("/cursos")
  await page.locator("input[type=file]").setInputFiles(file!)
  await expect(page.getByLabel("Curso 1", { exact: true })).toBeVisible({ timeout: 140000 })
  const values = await page
    .locator(".catalog-row")
    .evaluateAll((rows) =>
      rows.map((row) =>
        Array.from(row.querySelectorAll("input,select")).map((el) => (el as HTMLInputElement).value),
      ),
    )
  expect(values).toHaveLength(99)
  expect(values.filter((v) => v[2] === "Técnico")).toHaveLength(66)
  expect(values.every((v) => v[1] === "" && v[0].length >= 2)).toBeTruthy()
  const seq = values.filter((v) => v[2] === "Sequencial" && v[3] === "FAMAR")
  expect(seq).toHaveLength(33)
  expect(seq.filter((v) => v[4] === "1620")).toHaveLength(30)
  expect(seq.filter((v) => v[4] === "1200")).toHaveLength(2)
  expect(
    seq.some((v) => v[0] === "Curso Superior Sequencial em Magistério" && v[4] === "1540"),
  ).toBeTruthy()
  expect(values.filter((v) => v[0] === "Administração").map((v) => v[3])).toEqual(["CTÉCNICA", "CEIC"])
  await page.getByText("Confirmar atualização").click()
  await expect(page.getByText("Catálogo · 99")).toBeVisible()
  await page.reload()
  await expect(page.getByText("Catálogo · 99")).toBeVisible()
})
