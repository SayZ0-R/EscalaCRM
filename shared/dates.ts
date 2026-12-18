import { format, subDays, subMonths, parseISO, endOfMonth } from "date-fns"
export function today(now = new Date()) {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo" }).format(now)
}
export function timeNow(now = new Date()) {
  return (
    today(now) +
    "T" +
    new Intl.DateTimeFormat("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
      timeZone: "America/Sao_Paulo",
    }).format(now)
  )
}
export const dateBR = (date: string) => date.slice(0, 10).split("-").reverse().join("/")
export const iso = (date: Date) => format(date, "yyyy-MM-dd")
export function monthName(period: string) {
  return formatMonth.format(parseISO(period + "-01")).replace(/^./, (v) => v.toUpperCase())
}
const formatMonth = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" })
export const periods = [
  "Este mês",
  "Hoje",
  "Últimos 7 dias",
  "Últimos 30 dias",
  "Mês anterior",
  "Este ano",
  "Personalizado",
]
export function range(period: string, custom: string[], now = today()) {
  const date = parseISO(now)
  const month = now.slice(0, 7)
  switch (period) {
    case "Hoje":
      return [now, now]
    case "Últimos 7 dias":
      return [iso(subDays(date, 6)), now]
    case "Últimos 30 dias":
      return [iso(subDays(date, 29)), now]
    case "Mês anterior": {
      const prev = subMonths(date, 1)
      return [format(prev, "yyyy-MM-01"), iso(endOfMonth(prev))]
    }
    case "Este ano":
      return [now.slice(0, 4) + "-01-01", now]
    case "Personalizado":
      return custom
    default:
      return [month + "-01", now]
  }
}
