import { key } from "../shared/model"

export type CourseDraft = {
  name: string
  price: string
  certifier?: string
  track?: "Técnico" | "Sequencial"
  hours?: number
}
const title = /^(?:nome (?:do )?curso|curso|cursos|formacao|descricao do curso)$/
const cost = /^(?:preco|valor|investimento|valor do curso|preco do curso)(?:\s*\(?r\$\)?)?$/
const institution =
  /^(?:certificadora|certificado por|certificacao por|instituicao|faculdade|universidade|escola|centro universitario|instituto|mantenedora|parceiro|polo|ies|cnpj)\b/
const metadata =
  /^(?:curso[s]? disponiveis|lista de cursos|catalogo|tabela de|modalidade|duracao|carga horaria|horas|matricula|taxa|desconto|mensalidade|parcelas?|total|subtotal|validade|observacoes|contato|whatsapp|telefone|endereco|site|pagina|www|https?)\b/
const amount = /^(?:R\$\s*)?(\d{1,3}(?:\.\d{3})+|\d+)(,\d{1,2})?$/i
function priceOf(s: string) {
  return amount.test(s.trim()) ? s.replace(/^R\$\s*/i, "").trim() : ""
}
export function courseList(text: string) {
  const rows: CourseDraft[] = []
  const uncertain: CourseDraft[] = []
  let ignored = 0
  let course = -1,
    price = -1
  let pending: CourseDraft | undefined
  let nextInstitution = false
  const lines = text.split(/\r?\n/).filter((line) => line.trim())
  for (const raw of lines) {
    const cells = raw.split(/[\t;|]/).map((s) => s.trim())
    if (
      nextInstitution &&
      cells.length === 1 &&
      !/\d|:/.test(raw) &&
      !/^(?:curso|tecnico|pos |mba)\b/.test(key(raw))
    ) {
      nextInstitution = false
      ignored++
      continue
    }
    nextInstitution = /^(?:certificadora|instituicao|ies)\s*:?$/.test(key(raw))
    const index = cells.findIndex((s) => title.test(key(s)))
    if (
      index >= 0 &&
      cells.length > 1 &&
      cells.some((s) => cost.test(key(s)) || institution.test(key(s)))
    ) {
      course = index
      price = cells.findIndex((s) => cost.test(key(s)))
      pending = undefined
      ignored++
      continue
    }
    const tabular = course >= 0 && cells.length > 1
    let name = (tabular ? (cells[course] ?? "") : raw.trim()).replace(/^[•*-]\s*/, "")
    let value = tabular ? priceOf(cells[price] ?? "") : ""
    const explicit = /^(?:nome do curso|curso|formação)\s*[:=-]\s*/i
    const labeled = explicit.test(name)
    name = name.replace(explicit, "").trim()
    const separate = priceOf(name.replace(/^(?:preço|valor|investimento)\s*:?\s*/i, ""))
    if (!tabular && pending && separate && /R\$|,|preço|valor|investimento/i.test(name)) {
      pending.price = separate
      if (uncertain.at(-1) === pending) rows.push(uncertain.pop()!)
      pending = undefined
      continue
    }
    if (institution.test(key(name)) && !tabular) {
      ignored++
      continue
    }
    pending = undefined
    if (!tabular) {
      const match = name.match(/^(.*?)(?:\s+|[;|\t]|(?=R\$))\s*(R\$\s*)?([\d.]+(?:,\d{1,2})?)$/i)
      if (
        match &&
        (match[2] ||
          /[,.]/.test(match[3]) ||
          /[;|\t]/.test(name) ||
          (match[3].length >= 3 && !/^(?:19|20)\d{2}$/.test(match[3]) && !/^nr[- ]?$/i.test(match[1])))
      ) {
        value = priceOf(match[3])
        if (value) name = match[1].replace(/[\s;|–-]+$/, "").trim()
      }
      name = name
        .replace(/\s*(?:[|;\t]|\s+-\s+|\s+)(?:certificadora|instituição|certificado por)\b.*$/i, "")
        .trim()
    }
    const normalized = key(name)
    if (
      !/\p{L}{2}/u.test(name) ||
      title.test(normalized) ||
      cost.test(normalized) ||
      metadata.test(normalized) ||
      institution.test(normalized) ||
      /@|https?:|R\$|\d{7,}/i.test(name)
    ) {
      ignored++
      continue
    }
    const item = { name, price: value }
    const likely =
      tabular ||
      labeled ||
      /^(?:tecnico em|tecnologo em|pos[- ]graduacao em|bacharelado em|licenciatura em|mba em|curso de)\b/.test(
        normalized,
      ) ||
      (value && !/[;|\t]/.test(name))
    if (likely) rows.push(item)
    else uncertain.push(item)
    if (!value && !tabular) pending = item
  }
  return { rows, uncertain, ignored }
}
