import { expect, test } from "vitest"
import { pastedSheet } from "../src/pastedSheet"
import { fromMatrix } from "../shared/imports"

test("aceita linhas sem cabeçalho com menos células na primeira linha", () => {
  const { table, map } = pastedSheet("Ana\t11976541234\nBia\t21912345678\tbia@example.com")
  expect(table[0][2]).toContain("bia@example.com")
  expect(fromMatrix(table.slice(1), map)).toMatchObject([
    { name: "Ana", phone: "11976541234", email: "" },
    { name: "Bia", phone: "21912345678", email: "bia@example.com" },
  ])
})

test("preserva a linha incompleta quando o telefone aparece só depois", () => {
  const { table, map } = pastedSheet("Ana\nBia\t21912345678")
  expect(fromMatrix(table.slice(1), map)).toMatchObject([
    { name: "Ana", phone: "" },
    { name: "Bia", phone: "21912345678" },
  ])
})
