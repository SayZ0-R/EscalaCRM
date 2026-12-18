import { columns, fromMatrix, mapping, type Draft } from "../shared/imports"
import { key, phone } from "../shared/model"

const number = /(?<!\d)(?:\+?55[ .-]*)?\(?\d{2}\)?[ .-]*\d{4,5}[ .-]*\d{4}(?!\d)/g
const email = /[\w.+-]+@[\w.-]+\.[a-z]{2,}/i
const channel =
  /^(?:facebook|instagram|meta|google|tiktok|linkedin|youtube|whatsapp|site|landing page|indicacao|organico|trafego pago|campanha|anuncio|formulario|feirao|evento)(?:\b|$)/
const sourceLabel =
  /^(?:origem(?: (?:do )?lead)?|fonte(?: do lead)?|canal(?: de origem)?|source)\s*(?:[:=–-]\s*|\s+|$)/i
export function isSource(s: string) {
  return sourceLabel.test(s.trim()) || channel.test(key(s))
}
function clean(s: string) {
  return s.replace(/^[\s|:;,-]+|[\s|:;,-]+$/g, "").trim()
}
function person(s: string) {
  const name = clean(s.replace(/^(?:nome(?: completo| do lead)?|cliente|aluno|lead)\s*[:=-]?\s*/i, ""))
  if (
    isSource(name) ||
    /^(?:curso|cidade|telefone|contato|email|status|data|vendedor|responsavel|campanha|observacao|certificadora|total|leads|lista de|cadastro|interesse)\b/.test(
      key(name),
    )
  )
    return ""
  return /^[\p{L}][\p{L} .'’-]{1,99}$/u.test(name) ? name : ""
}

// Linhas de contexto não são contatos. Preserve as linhas de dados incompletas para correção.
export function leadTable(table: string[][], map: number[]) {
  const out = [table[0]]
  const sourceIndex = columns.indexOf("source")
  let source = map[sourceIndex]
  let ignored = 0
  let waiting = false
  let pending = ""
  for (const row of table.slice(1)) {
    const cells = row.map((s) => s.trim()).filter(Boolean)
    const first = cells[0] ?? ""
    const hasPhone = cells.some((s) => phone(s))
    const labels = !hasPhone && cells.length >= 2 ? mapping(cells.slice(0, 12)) : undefined
    if (labels && labels[0] >= 0 && labels[1] >= 0) {
      ignored++
      continue
    }
    if (
      !hasPhone &&
      cells.length <= 2 &&
      (sourceLabel.test(first) || (cells.length === 1 && (waiting || isSource(first))))
    ) {
      const value = clean(first.replace(sourceLabel, "")) || cells[1] || ""
      waiting = !value
      ignored++
      if (!value) continue
      if (source < 0) {
        source = table.reduce((max, r) => Math.max(max, r.length), 0)
        out[0] = [...out[0]]
        while (out[0].length < source) out[0].push("")
        out[0].push("Origem")
        map[sourceIndex] = source
      }
      const last = out.at(-1)!
      if (out.length === 1) pending = value
      else if (!last[source]?.trim()) last[source] = value
      continue
    }
    waiting = false
    if (pending && !row[source]?.trim()) row[source] = pending
    pending = ""
    out.push(row)
  }
  return { table: out, ignored }
}

export function printLeads(text: string) {
  const rows: Draft[] = []
  let draft = fromMatrix([[]], [])[0]
  let waiting = ""
  function flush() {
    if (draft.phone) rows.push({ ...draft, review: "Conferir leitura" })
    draft = fromMatrix([[]], [])[0]
    waiting = ""
  }
  const parts = text
    .replace(/\r/g, "")
    .split(
      /\n|[;|\t]+| +(?=(?:origem(?: do lead)?|nome(?: completo)?|telefone|celular|whatsapp|e-?mail|cidade|curso(?: de interesse)?)\s*:)/i,
    )
  for (const part of parts) {
    const line = part.trim()
    if (!line) continue
    const address = line.match(email)?.[0]
    const rest = clean(line.replace(email, ""))
    if (sourceLabel.test(rest) && !/(?:telefone|celular|whatsapp)\s*:/i.test(rest)) {
      const channelName = clean(rest.replace(sourceLabel, ""))
      if (channelName) draft.source = channelName
      waiting = channelName ? "" : "origem"
      continue
    }
    const phones = [...rest.matchAll(number)]
    if (phones.length) {
      let start = 0
      for (const match of phones) {
        if (draft.phone) flush()
        const prefix = clean(
          rest
            .slice(start, match.index)
            .replace(/(?:telefone|celular|whatsapp|fone|tel|contato|zap)\s*[:=-]?\s*$/i, ""),
        )
        if (isSource(prefix)) draft.source = clean(prefix.replace(sourceLabel, ""))
        else draft.name = person(prefix) || draft.name
        draft.phone = match[0]
        if (address && phones.length === 1) draft.email = address
        start = match.index + match[0].length
      }
      const tail = clean(rest.slice(start))
      if (isSource(tail)) draft.source = clean(tail.replace(sourceLabel, ""))
      waiting = ""
      continue
    }
    if (address) {
      draft.email = address
      waiting = ""
      continue
    }
    const label = rest.match(
      /^(curso(?: de interesse)?|cidade|nome(?: completo| do lead)?|telefone|celular|whatsapp|e-?mail|origem(?: do lead)?|fonte|canal)\s*(?:[:=-]\s*|$)(.*)$/i,
    )
    if (label) {
      waiting = label[1].toLowerCase().split(" ")[0]
      if (!label[2]) continue
    }
    const value = label?.[2] ?? rest
    if (waiting === "curso" || waiting === "cidade") draft[waiting === "curso" ? "course" : "city"] = value
    else if (["origem", "fonte", "canal"].includes(waiting) || isSource(value))
      draft.source = clean(value.replace(sourceLabel, ""))
    else if (person(value)) {
      if (draft.phone) flush()
      draft.name = person(value)
    }
    waiting = ""
  }
  flush()
  return rows
}
