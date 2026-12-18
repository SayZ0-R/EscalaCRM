import Papa from "papaparse"
import { columns, mapping } from "../shared/imports"
import { phone } from "../shared/model"
import { isSource } from "./printLeads"

export function pastedSheet(text: string, header?: boolean) {
  if (new Blob([text]).size > 4000000) throw Error("Cole até 4 MB por vez.")
  const first = text.split(/\r?\n/).find((line) => /[\t;,]/.test(line)) ?? ""
  const delimiter = first.includes("\t") ? "\t" : first.includes(";") ? ";" : ","
  const parsed = Papa.parse<string[]>(text, { delimiter, skipEmptyLines: "greedy" })
  if (parsed.errors.some((e) => e.type === "Quotes")) throw Error("Confira as aspas nas células copiadas.")
  const data = parsed.data
  if (!data.length || data.some((r) => r.length > 100) || data.length > 2001)
    throw Error("Cole até 2.000 contatos com no máximo 100 colunas.")
  const width = data.reduce((max, row) => Math.max(max, row.length), 0)
  const mapped = mapping(data[0], data.slice(1))
  const hasHeader =
    header ?? (data.length > 1 && (mapped[0] >= 0 || mapped[1] >= 0) && !data[0].some((v) => phone(v)))
  const body = hasHeader ? data.slice(1) : data
  if (!body.length || body.length > 2000) throw Error("Cole de 1 a 2.000 contatos além do cabeçalho.")
  const labels = Array.from({ length: width }, (_, i) => {
    if (hasHeader) return data[0][i] ?? ""
    const example = body.find((row) => row[i]?.trim())?.[i] ?? ""
    return "Coluna " + (i + 1) + (example ? " · " + example.slice(0, 32) : "")
  })
  if (!hasHeader) {
    mapped.fill(-1)
    const sample = body.slice(0, 25)
    const detect = (match: (v: string) => boolean) =>
      labels.findIndex((_, i) => sample.some((row) => match(row[i] ?? "")))
    mapped[1] = detect((v) => !!phone(v))
    mapped[2] = detect((v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()))
    const contacts = sample.filter((row) => phone(row[mapped[1]] ?? ""))
    const candidates = contacts.length ? contacts : sample
    const origin = labels.findIndex(
      (_, i) => !mapped.includes(i) && candidates.some((row) => isSource(row[i] ?? "")),
    )
    mapped[columns.indexOf("source")] = origin
    mapped[0] = labels.findIndex(
      (_, i) =>
        !mapped.includes(i) &&
        candidates.some((row) => /\p{L}/u.test(row[i] ?? "") && !isSource(row[i] ?? "")),
    )
    if (mapped[1] < 0 && width === 2 && mapped[0] >= 0 && mapped[2] < 0) mapped[1] = 1 - mapped[0]
  }
  return { table: [labels, ...body], map: mapped, hasHeader }
}
