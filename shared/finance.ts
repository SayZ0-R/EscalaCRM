import { z } from "zod"
export const statuses = ["Confirmada", "Pendente", "Parcialmente paga", "Cancelada", "Estornada"] as const
export const methods = [
  "Pix",
  "Cartão de crédito",
  "Cartão de débito",
  "Boleto",
  "Dinheiro",
  "Transferência",
  "Outros",
] as const
export const amount = z.int().min(0).max(99999999999)
export const month = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/)
export const saleForm = z.object({
  lead: z.string().min(1),
  course: z.string().trim().min(1).max(160),
  category: z.string().max(80).default(""),
  price: amount.min(1),
  discount: amount.default(0),
  percent: z.boolean().default(false),
  method: z.enum(methods),
  parts: z.int().min(1).max(120).default(1),
  date: z.iso.date(),
  status: z.enum(statuses),
  received: amount.optional(),
  notes: z.string().max(4000).default(""),
  source: z.string().max(100).default(""),
})
export type SaleInput = z.output<typeof saleForm>
export type Sale = SaleInput & { institutionManaged?: boolean; id: string; total: number; received: number }
export class BusinessError extends Error {}
export function ensure(condition: unknown, message: string): asserts condition {
  if (!condition) throw new BusinessError(message)
}
export const brl = (value: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value / 100)
export function cents(input: string) {
  const raw = input.trim().replace(/^R\$\s*/, "")
  if (!raw) return 0
  const value = /^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(raw) ? raw.replace(/\./g, "") : raw
  ensure(/^\d+([.,]\d{1,2})?$/.test(value), "Informe um valor positivo com até duas casas decimais.")
  const [whole, frac = ""] = value.split(/[.,]/)
  const result = Number(whole + frac.padEnd(2, "0"))
  ensure(amount.safeParse(result).success, "Valor acima do limite.")
  return result
}
export const moneyInput = (value: number) => (value / 100).toFixed(2).replace(".", ",")
export function ratio(value: number, numerator: number, denominator: number) {
  ensure(
    Number.isSafeInteger(value) &&
      value >= 0 &&
      Number.isSafeInteger(numerator) &&
      numerator >= 0 &&
      Number.isSafeInteger(denominator) &&
      denominator > 0,
    "Cálculo monetário inválido.",
  )
  return Number(
    (BigInt(value) * BigInt(numerator) + BigInt(Math.floor(denominator / 2))) / BigInt(denominator),
  )
}
export function net(price: number, discount: number, percent: boolean) {
  ensure(!percent || discount <= 10000, "O desconto máximo é 100%.")
  const total = price - (percent ? ratio(price, discount, 10000) : discount)
  ensure(total > 0, "O valor final deve ser maior que zero.")
  return total
}
export function calculateSale(data: SaleInput, id: string): Sale {
  const total = net(data.price, data.discount, data.percent)
  ensure(total >= data.parts, "Cada parcela deve ter pelo menos um centavo.")
  const received =
    data.status === "Confirmada"
      ? (data.received ?? 0)
      : data.status === "Parcialmente paga"
        ? (data.received ?? 0)
        : 0
  ensure(received <= total, "Recebimento acima do valor final.")
  ensure(
    data.status !== "Parcialmente paga" || (received > 0 && received < total),
    "O pagamento parcial deve estar entre zero e o valor final.",
  )
  return { ...data, id, total, received, institutionManaged: data.received === undefined }
}
export const tier = z.object({ from: amount, rate: z.int().min(0).max(10000) })
export const rule = z
  .object({ since: month, tiers: z.array(tier).min(1).max(10) })
  .refine(
    (r) => r.tiers[0]?.from === 0 && r.tiers.every((t, i, a) => i === 0 || t.from > a[i - 1].from),
    "As faixas devem crescer a partir de zero.",
  )
export type Rule = z.infer<typeof rule>
export const initialRule: Rule = {
  since: "0001-01",
  tiers: [
    { from: 0, rate: 500 },
    { from: 1000001, rate: 700 },
    { from: 2000000, rate: 1000 },
  ],
}
export function commission(revenue: number, policy = initialRule) {
  const index = policy.tiers.findLastIndex((t) => t.from <= revenue)
  const rate = policy.tiers[index].rate
  const next = policy.tiers[index + 1]
  return {
    revenue,
    rate,
    earned: ratio(revenue, rate, 10000),
    next,
    remaining: next ? next.from - revenue : 0,
  }
}
export function simulate(revenue: number, ticket: number, policy = initialRule) {
  const current = commission(revenue, policy),
    future = commission(revenue + ticket, policy)
  return {
    ...future,
    gain: future.earned - current.earned,
    salesNeeded: ticket ? Math.ceil(current.remaining / ticket) : 0,
  }
}
export function policyFor(rules: Rule[], period: string) {
  return rules.findLast((r) => r.since <= period) ?? initialRule
}
export const sum = <T>(values: T[], fn: (v: T) => number) => values.reduce((s, v) => s + fn(v), 0)
export function totals(sales: Sale[]) {
  const confirmed = sales.filter((s) => s.status === "Confirmada"),
    revenue = sum(confirmed, (s) => s.total)
  const open = sales.filter((s) => !closed(s) && (!s.institutionManaged || s.status === "Pendente"))
  return {
    revenue,
    count: confirmed.length,
    ticket: confirmed.length ? ratio(revenue, 1, confirmed.length) : 0,
    received: sum(open, (s) => s.received),
    pending: sum(open, (s) => s.total - s.received),
  }
}
export const closed = (s: Sale) => s.status === "Cancelada" || s.status === "Estornada"
export function monthly(sales: Sale[], rules: Rule[], period: string) {
  const info = totals(sales.filter((s) => s.date.startsWith(period)))
  return { ...info, ...commission(info.revenue, policyFor(rules, period)) }
}
// Uma janela parcial recebe a parcela da comissão correspondente às suas vendas,
// com a alíquota retroativa calculada sobre o mês completo.
export function rangeCommission(sales: Sale[], rules: Rule[], start: string, end: string) {
  const months = new Map<string, { all: number; before: number; through: number }>()
  for (const sale of sales) {
    if (sale.status !== "Confirmada") continue
    const period = sale.date.slice(0, 7)
    const item = months.get(period) ?? { all: 0, before: 0, through: 0 }
    item.all += sale.total
    if (sale.date < start) item.before += sale.total
    if (sale.date <= end) item.through += sale.total
    months.set(period, item)
  }
  return sum([...months], ([period, item]) => {
    const { rate } = commission(item.all, policyFor(rules, period))
    return ratio(item.through, rate, 10000) - ratio(item.before, rate, 10000)
  })
}
