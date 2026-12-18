import { key, leadForm, phone, type Lead, type LeadData } from "./model.js"
import { cents } from "./finance.js"
export const headers = {
  name: ["Nome", "nome completo", "cliente", "lead", "aluno", "nome do lead", "nome do cliente", "name"],
  phone: [
    "Telefone",
    "telefone celular",
    "celular",
    "fone",
    "tel",
    "número do whatsapp",
    "whatsapp",
    "whats",
    "zap",
    "numero",
    "phone",
    "contato",
  ],
  email: ["E-mail", "email", "correio eletronico"],
  course: ["Curso", "curso de interesse", "produto", "interesse", "course"],
  city: ["Cidade", "municipio", "city"],
  uf: ["UF", "estado"],
  source: [
    "Origem",
    "origem do lead",
    "origem lead",
    "fonte do lead",
    "canal de origem",
    "canal",
    "fonte",
    "source",
  ],
  value: ["Valor", "proposta", "valor da proposta", "preco"],
  category: ["Categoria", "categoria do curso"],
  tags: ["Tags", "etiquetas"],
  notes: ["Observações", "obs", "notas"],
  whatsapp: ["WhatsApp", "whats", "zap", "número do WhatsApp"],
  owner: ["Responsável", "consultor", "vendedor"],
  company: ["Empresa", "empresa onde trabalha"],
  education: ["Escolaridade"],
  experience: ["Experiência", "experiencia profissional"],
  area: ["Área de atuação"],
  objection: ["Objeção", "objecao principal"],
}
export type Column = keyof typeof headers
export const columns = Object.keys(headers) as Column[]
export type Draft = Record<Column, string> & { selected: boolean; review: string }
function normalize(s: string) {
  return key(s).replace(/[^a-z0-9]/g, "")
}
export function mapping(names: string[], rows: string[][] = []) {
  const indices = columns.map(
    (col) =>
      headers[col]
        .map((alias) => names.findIndex((n) => normalize(n) === normalize(alias)))
        .find((i) => i >= 0) ?? -1,
  )
  const whats = columns.indexOf("whatsapp")
  const explicit = names.findIndex((n) => normalize(n) === "numerodowhatsapp")
  if (explicit >= 0 && rows.every((row) => !importCell("whatsapp", row[indices[whats]])))
    indices[whats] = explicit
  if (indices[whats] === indices[columns.indexOf("phone")]) indices[whats] = -1
  return indices
}
function importCell(column: Column, raw: string | undefined) {
  const value = raw?.trim() ?? ""
  if (column === "whatsapp" && /^(?:abrir(?: (?:o )?whatsapp)?|[-–—]+)$/i.test(value)) return ""
  return value
}
export function fromMatrix(matrix: string[][], map: number[]) {
  return matrix.map(
    (r) =>
      ({
        ...Object.fromEntries(columns.map((c, i) => [c, importCell(c, r[map[i]])])),
        selected: true,
        review: "",
      }) as Draft,
  )
}
export function checkRows(rows: Draft[], leads: Lead[]) {
  const numbers = new Set(leads.flatMap((l) => [l.phone, l.whatsapp]).filter(Boolean))
  const emails = new Set(leads.map((l) => key(l.email)).filter(Boolean))
  return rows.map((row) => {
    const p = phone(row.phone),
      whatsapp = phone(row.whatsapp)
    const contacts = [p, whatsapp].filter(Boolean)
    let invalid = "",
      data: LeadData | undefined
    if (row.name.trim().length < 2) invalid = "Falta nome"
    else if (!p) invalid = "Telefone inválido"
    else if (row.whatsapp && !whatsapp) invalid = "WhatsApp inválido"
    else {
      try {
        const value = cents(row.value)
        const parsed = leadForm.safeParse({ ...row, value, email: row.email.trim(), phone: p, whatsapp })
        if (parsed.success) data = parsed.data
        else invalid = parsed.error.issues[0].path[0] === "email" ? "E-mail inválido" : "Revisar campos"
      } catch {
        invalid = "Valor inválido"
      }
    }
    const duplicate = !invalid && contacts.some((n) => numbers.has(n))
    const email = key(row.email)
    const repeated = email && emails.has(email)
    if (row.selected && !duplicate && !invalid) {
      contacts.forEach((n) => numbers.add(n))
      if (email) emails.add(email)
    }
    const review = (repeated ? "E-mail repetido. " : "") + row.review
    return {
      invalid,
      duplicate,
      review,
      data,
      status: invalid || (duplicate ? "Telefone repetido" : review || "Pronto"),
      ok: !!data && !duplicate && row.selected,
    }
  })
}
