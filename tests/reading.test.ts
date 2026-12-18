import { expect, test } from "vitest"
import { courseList } from "../src/courseList"
import { leadTable, printLeads } from "../src/printLeads"
import { pastedSheet } from "../src/pastedSheet"
import { fromMatrix } from "../shared/imports"

function sheet(text: string) {
  const { table, map } = pastedSheet(text)
  return fromMatrix(leadTable(table, map).table.slice(1), map)
}
test("a origem não substitui o nome antes ou depois do telefone", () => {
  expect(
    printLeads(
      "Nome: Ana Silva\nOrigem do lead: Facebook Ads\nTelefone: 11987654321\nCurso: Excel\nNome: Bia Dias\nWhatsApp: 21987654321\nOrigem: Indicação",
    ),
  ).toMatchObject([
    { name: "Ana Silva", source: "Facebook Ads", course: "Excel" },
    { name: "Bia Dias", source: "Indicação" },
  ])
  expect(printLeads("Instagram\n11987654321")).toMatchObject([{ name: "", source: "Instagram" }])
  expect(printLeads("Ana Silva (11) 98765-4321 Origem: Instagram")).toMatchObject([
    { name: "Ana Silva", source: "Instagram" },
  ])
})
test("planilha com origens em linhas, colunas e títulos repetidos", () => {
  expect(
    sheet(
      "Nome\tTelefone\nAna\t11987654321\nOrigem do lead\tCampanha A\nNome\tTelefone\nBia\t21987654321\nInstagram",
    ),
  ).toMatchObject([
    { name: "Ana", source: "Campanha A" },
    { name: "Bia", source: "Instagram" },
  ])
  expect(sheet("Origem do lead\tTelefone\tNome\nGoogle\t11987654321\tAna")).toMatchObject([
    { name: "Ana", source: "Google" },
  ])
  expect(sheet("Instagram\tAna\t11987654321\nFacebook\tBia\t21987654321")).toMatchObject([
    { name: "Ana", source: "Instagram" },
    { name: "Bia", source: "Facebook" },
  ])
})
test("certificadora não entra no catálogo mesmo na primeira coluna", () => {
  expect(
    courseList("Certificadora\tCurso\tValor\nAlfa\tEnfermagem\tR$ 1.200,00\nBeta\tExcel\t900").rows,
  ).toEqual([
    { name: "Enfermagem", price: "1.200,00" },
    { name: "Excel", price: "900" },
  ])
})
test("separa avisos e nomes ambíguos de cursos e valores", () => {
  const result = courseList(
    "Certificadora: Alfa\nFaculdade Beta\nTurma aberta\nEnfermagem R$ 900,00\nCarga horária 1200\nCurso: Excel\nValor: R$ 500,00\nTotal R$ 1.400,00",
  )
  expect(result.rows).toEqual([
    { name: "Enfermagem", price: "900,00" },
    { name: "Excel", price: "500,00" },
  ])
  expect(result.uncertain).toEqual([{ name: "Turma aberta", price: "" }])
})
