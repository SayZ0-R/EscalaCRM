import type { Page } from "@playwright/test"
export async function fillRegistration(page: Page) {
  await page.getByLabel("CPF", { exact: true }).fill("000.000.000-00")
  await page.getByLabel("RG", { exact: true }).fill("RG-TESTE")
  await page.getByLabel("Órgão emissor").fill("SSP/SP")
  await page.getByLabel("Data de nascimento").fill("2000-02-28")
  await page.getByRole("combobox", { name: "Estado civil" }).selectOption("Solteiro(a)")
  await page.getByLabel("Nome do pai").fill("Pai Exemplo")
  await page.getByLabel("Nome da mãe").fill("Mãe Exemplo")
  await page.getByLabel("Cidade de nascimento").fill("Campinas")
  await page.getByRole("combobox", { name: "Estado de nascimento" }).selectOption("SP")
  await page.getByLabel("Endereço", { exact: true }).fill("Rua Exemplo, 123, Campinas, SP")
  await page.getByLabel("CEP", { exact: true }).fill("00000-000")
}
