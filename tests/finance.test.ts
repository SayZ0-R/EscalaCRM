import { describe, it, expect } from "vitest"
import {
  calculateSale,
  cents,
  commission,
  net,
  rangeCommission,
  saleForm,
  simulate,
  totals,
  initialRule,
  monthly,
} from "../shared/finance"
import { today, range } from "../shared/dates"
describe("comissão mensal retroativa em centavos", () => {
  it.each([
    [0, 0],
    [500000, 25000],
    [1000000, 50000],
    [1000001, 70000],
    [1200000, 84000],
    [1500000, 105000],
    [1800000, 126000],
    [1944000, 136080],
    [1999999, 140000],
    [2000000, 200000],
    [2025000, 202500],
    [3000000, 300000],
  ])("%i => %i", (total, earned) => expect(commission(total).earned).toBe(earned))
  it("conta o primeiro centavo da segunda faixa", () => expect(commission(1000000).remaining).toBe(1))
  it("simula o ganho real", () =>
    expect(simulate(1944000, 81000)).toMatchObject({
      rate: 1000,
      earned: 202500,
      revenue: 2025000,
      gain: 66420,
      salesNeeded: 1,
      remaining: 0,
    }))
  const sale = (price: number, date: string, status = "Confirmada", received?: number) =>
    calculateSale(
      saleForm.parse({ lead: "lead", course: "Teste", price, date, method: "Pix", status, received }),
      "1",
    )
  it("separa faturamento, caixa e saldo devedor", () => {
    const list = [
      sale(1000, "2025-05-09", "Confirmada", 400),
      sale(250, "2025-05-09", "Parcialmente paga", 100),
      sale(2000, "2025-05-09", "Pendente"),
      sale(800, "2025-05-09", "Estornada"),
    ]
    expect(totals(list)).toEqual({ revenue: 1000, count: 1, received: 500, pending: 2750, ticket: 1000 })
    expect(() => sale(250, "2025-05-09", "Parcialmente paga", 250)).toThrow()
  })
  it("usa a faixa mensal completa para janelas parciais e preserva o histórico", () => {
    const sales = [sale(1000000, "2026-01-01"), sale(1000000, "2026-01-31"), sale(1000000, "2026-02-01")]
    const rules = [initialRule, { since: "2026-02", tiers: [{ from: 0, rate: 200 }] }]
    expect(monthly(sales, rules, "2026-01").earned).toBe(200000)
    expect(rangeCommission(sales, rules, "2026-01-31", "2026-02-02")).toBe(120000)
    expect(rangeCommission(sales, rules, "2026-01-01", "2026-01-31")).toBe(200000)
  })
  it("arredonda desconto percentual com precisão de centavos", () => {
    expect(net(1001, 5000, true)).toBe(500)
    expect(net(1001, 500, false)).toBe(501)
    expect(() => net(1, 10000, true)).toThrow()
    expect(cents("R$ 10.000,01")).toBe(1000001)
    expect(cents("0.29")).toBe(29)
    expect(() => cents("-2")).toThrow()
  })
  it("usa o fuso de São Paulo e os limites de calendário", () => {
    expect(today(new Date("2026-01-01T02:59:00Z"))).toBe("2025-12-31")
    expect(range("Mês anterior", [], "2024-03-31")).toEqual(["2024-02-01", "2024-02-29"])
  })
})
