import { useState } from "react"
import {
  ArrowRight,
  Coins,
  Download,
  Pencil,
  ShoppingBag,
  SlidersHorizontal,
  Target,
  Wallet,
} from "lucide-react"
import { format, addMonths, parseISO, getDaysInMonth } from "date-fns"
import {
  brl,
  cents,
  moneyInput,
  monthly,
  methods,
  net,
  closed,
  policyFor,
  rangeCommission,
  ratio,
  simulate,
  statuses,
  totals,
  type Sale,
} from "../shared/finance"
import { dateBR, today, monthName } from "../shared/dates"
import { findLead, key, courseLabel } from "../shared/model"
import {
  Add,
  Badge,
  Buttons,
  Empty,
  Field,
  get,
  Modal,
  Page,
  Panel,
  Person,
  SearchBox,
  useCRM,
  useMonth,
  usePeriod,
  useSubmit,
} from "./core"
import { download } from "./export"
import { Chart } from "./Dashboard"

export function Money({
  name,
  value,
  required = false,
  onChange,
  label,
}: {
  name: string
  value?: number
  required?: boolean
  onChange?: (v: string) => void
  label?: string
}) {
  return (
    <input
      aria-label={label}
      required={required}
      name={name}
      defaultValue={value === undefined ? "" : moneyInput(value)}
      placeholder="0,00"
      inputMode="decimal"
      onChange={(e) => onChange?.(e.target.value)}
    />
  )
}
export function SaleForm({ id, lead }: { id?: string; lead?: string }) {
  const { w, open, save } = useCRM()
  const old = w.sales.find((s) => s.id === id)
  const [client, setClient] = useState(old?.lead ?? lead ?? "")
  const l = findLead(w, client)
  const quote = !old
    ? w.quotes?.find(
        (q) =>
          q.lead === client && q.course === l?.course && net(q.price, q.discount, q.percent) === l.value,
      )
    : undefined
  const [status, setStatus] = useState<Sale["status"]>(old?.status ?? "Confirmada")
  const [price, setPrice] = useState(moneyInput(old?.price ?? quote?.price ?? l?.value ?? 0))
  const [discount, setDiscount] = useState(moneyInput(old?.discount ?? quote?.discount ?? 0))
  const [parts, setParts] = useState(old?.parts ?? quote?.parts ?? 1)
  const [percent, setPercent] = useState(old?.percent ?? quote?.percent ?? false)
  const previous = w.sales.find((s) => s.lead === client && !closed(s))
  let total = 0
  try {
    total = net(cents(price), cents(discount), percent)
  } catch {
    total = 0
  }
  const submit = useSubmit(async (d) => {
    const data = {
      lead: client,
      course: get(d, "course"),
      category: get(d, "category"),
      source: get(d, "source"),
      price: cents(get(d, "price")),
      discount: cents(get(d, "discount")),
      percent,
      method: get(d, "method") as Sale["method"],
      date: get(d, "date"),
      parts,
      status,

      notes: get(d, "notes"),
    }
    const run = () => save({ type: "sale", id, data, additional: d.has("additional") }, "Venda salva")
    if (["Cancelada", "Estornada"].includes(status)) {
      open({
        kind: "confirm",
        title: status === "Cancelada" ? "Cancelar venda?" : "Estornar venda?",
        body: "A venda continuará no histórico e os totais do mês serão recalculados. Esta ação encerra o registro.",
        action: run,
      })
      return
    }
    if (await run()) open(null)
  })
  const close = () => open(null)
  return (
    <Modal title={old ? "Editar venda" : "Nova venda"} wide close={close}>
      {!w.leads.some((x) => !x.archived) && !old ? (
        <Empty
          icon={<ShoppingBag />}
          title="Cadastre o cliente primeiro"
          hint="Toda venda precisa estar vinculada a um lead."
          action={<Add onClick={() => open({ kind: "lead" })}>Novo lead</Add>}
        />
      ) : (
        <form onSubmit={submit} className="form">
          <Field title="Cliente" full>
            <select
              required
              value={client}
              disabled={!!old}
              onChange={(e) => {
                setClient(e.target.value)
                const person = findLead(w, e.target.value)
                const q = w.quotes?.find(
                  (row) =>
                    row.lead === person?.id &&
                    row.course === person?.course &&
                    net(row.price, row.discount, row.percent) === person?.value,
                )
                setPrice(moneyInput(q?.price ?? person?.value ?? 0))
                setDiscount(moneyInput(q?.discount ?? 0))
                setParts(q?.parts ?? 1)
                setPercent(q?.percent ?? false)
              }}
            >
              <option value="">Selecione um lead</option>
              {w.leads
                .filter((x) => !x.archived || x.id === client)
                .map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name} · {x.phone}
                  </option>
                ))}
            </select>
          </Field>
          {previous && !old && (
            <div className="notice full">
              <button
                type="button"
                className="link"
                onClick={() => open({ kind: "sale", id: previous.id })}
              >
                Abrir venda existente de {brl(previous.total)}
                <ArrowRight />
              </button>
              <label className="check">
                <input type="checkbox" required name="additional" />
                Confirmo que esta é outra venda para o mesmo cliente.
              </label>
            </div>
          )}
          <Field title="Curso ou produto">
            <input
              key={client}
              name="course"
              list="sale-courses"
              defaultValue={old?.course ?? l?.course}
              required
              maxLength={160}
            />
          </Field>
          <datalist id="sale-courses">
            {w.courses?.map((c) => (
              <option key={courseLabel(c)} value={courseLabel(c)} />
            ))}
          </datalist>
          <Field title="Categoria">
            <input key={client} name="category" defaultValue={old?.category ?? l?.category} />
          </Field>
          <Field title="Valor original (R$)">
            <Money
              key={client}
              name="price"
              value={old?.price ?? quote?.price ?? (l?.value || undefined)}
              required
              onChange={setPrice}
            />
          </Field>
          <Field title="Desconto">
            <div className="inline">
              <Money
                key={client}
                name="discount"
                value={old?.discount || quote?.discount || undefined}
                onChange={setDiscount}
              />
              <select
                aria-label="Tipo de desconto"
                value={percent ? "%" : "R$"}
                onChange={(e) => setPercent(e.target.value === "%")}
              >
                <option>R$</option>
                <option>%</option>
              </select>
            </div>
          </Field>
          <Field title="Forma de pagamento">
            <select name="method" defaultValue={old?.method}>
              {methods.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </Field>
          <Field title="Parcelas">
            <input
              type="number"
              min={1}
              max={120}
              required
              key={client}
              defaultValue={parts}
              onChange={(e) => setParts(Number(e.target.value))}
            />
          </Field>
          <Field title="Data da venda">
            <input type="date" required name="date" max={today()} defaultValue={old?.date ?? today()} />
          </Field>
          <Field title="Situação da venda">
            <select value={status} onChange={(e) => setStatus(e.target.value as Sale["status"])}>
              {statuses
                .slice(0, old ? 5 : 2)
                .filter((v) => v !== "Parcialmente paga" || old?.status === v)
                .map((v) => (
                  <option key={v}>{v}</option>
                ))}
            </select>
          </Field>
          <small className="full">
            A instituição recebe os pagamentos. Somente vendas confirmadas entram no faturamento e na
            comissão.
          </small>
          <Field title="Origem">
            <input key={client} name="source" defaultValue={old?.source ?? l?.source} />
          </Field>
          <Field title="Observações" full>
            <textarea rows={2} name="notes" maxLength={4000} defaultValue={old?.notes} />
          </Field>
          <div className="notice full split">
            <div>
              Valor final <strong>{brl(total)}</strong>
            </div>
            {parts >= 1 && Number.isInteger(parts) && (
              <small>
                {parts}× {brl(Math.floor(total / parts))}
                {total % parts ? " + " + brl(total % parts) + " na primeira parcela" : ""}
              </small>
            )}
          </div>
          <Buttons label={old ? "Salvar venda" : "Registrar venda"} />
        </form>
      )}
    </Modal>
  )
}
export function SaleTable({ sales, compact = false }: { sales: Sale[]; compact?: boolean }) {
  const { w, open } = useCRM()
  return (
    <div className="scroll">
      <table>
        <thead>
          <tr>
            <th>Cliente</th>
            <th>Curso</th>
            <th>Data</th>
            <th>Valor final</th>
            {!compact && (
              <>
                <th>Pagamento</th>
              </>
            )}
            <th>Status</th>
            {!compact && <th />}
          </tr>
        </thead>
        <tbody>
          {sales.map((s) => (
            <tr key={s.id}>
              <td>
                <Person lead={findLead(w, s.lead)} />
              </td>
              <td>{s.course}</td>
              <td>{dateBR(s.date)}</td>
              <td>
                <b>{brl(s.total)}</b>
              </td>
              {!compact && (
                <>
                  <td>
                    {s.method} · {s.parts}×
                  </td>
                </>
              )}
              <td>
                <Badge value={s.status} />
              </td>
              {!compact && (
                <td>
                  {!closed(s) && (
                    <button
                      className="icon"
                      title="Editar venda"
                      onClick={() => open({ kind: "sale", id: s.id })}
                    >
                      <Pencil />
                    </button>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
export function Stats({ items }: { items: [string, string | number][] }) {
  return (
    <div className="metrics secondary">
      {items.map(([title, value]) => (
        <Panel key={title}>
          <small>{title}</small>
          <strong>{value}</strong>
        </Panel>
      ))}
    </div>
  )
}
export function Sales({ financial = false }: { financial?: boolean }) {
  const { w, open } = useCRM()
  const { selector, start, end } = usePeriod()
  const [q, setQ] = useState(""),
    [filter, setFilter] = useState("")
  const period = w.sales.filter((s) => s.date >= start && s.date <= end)
  const list = period
    .filter(
      (s) =>
        (!filter || s.status === filter) &&
        key([findLead(w, s.lead)?.name, s.course, s.method].join(" ")).includes(key(q)),
    )
    .sort((a, b) => b.date.localeCompare(a.date))
  const info = totals(period)
  const commission = rangeCommission(w.sales, w.rules, start, end)
  const report = () =>
    download("vendas", [
      [
        "Cliente",
        "Produto",
        "Data",
        "Forma",
        "Parcelas",
        "Valor original",
        "Valor final",

        "Status",
        "Origem",
      ],
      ...list.map((s) => [
        findLead(w, s.lead)?.name ?? "",
        s.course,
        dateBR(s.date),
        s.method,
        String(s.parts),
        moneyInput(s.price),
        moneyInput(s.total),

        s.status,
        s.source,
      ]),
    ])
  return (
    <Page
      title={financial ? "Financeiro" : "Vendas"}
      subtitle={
        financial
          ? "Faturamento e comissão por data da venda."
          : "Registre o aluno, o curso e as condições negociadas."
      }
      tools={
        <>
          {selector}
          <Add onClick={() => open({ kind: "sale" })}>Nova venda</Add>
        </>
      }
    >
      <Stats
        items={[
          ["Faturamento", brl(info.revenue)],
          ["Vendas confirmadas", info.count],
          ["A confirmar", period.filter((s) => !closed(s) && s.status !== "Confirmada").length],
          financial ? ["Comissão", brl(commission)] : ["Ticket médio", brl(info.ticket)],
        ]}
      />
      <Panel
        title="Histórico de vendas"
        tools={
          <button disabled={!list.length} onClick={report}>
            <Download />
            Exportar CSV
          </button>
        }
      >
        <div className="toolbar">
          <SearchBox placeholder="Buscar cliente ou curso" value={q} set={setQ} />
          <select
            value={filter}
            aria-label="Filtrar situação da venda"
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="">Todos os status</option>
            {statuses.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
        {list.length ? (
          <SaleTable sales={list} />
        ) : (
          <Empty
            icon={<Wallet />}
            title="Nenhuma venda encontrada"
            hint="Registre uma venda ou altere os filtros."
          />
        )}
      </Panel>
      {financial && (
        <Panel title="Histórico de alterações financeiras">
          <div className="pad stack">
            {w.events
              .filter((e) => e.sale && period.some((s) => s.id === e.sale))
              .map((e, i) => (
                <div className="split" key={i}>
                  <span>
                    {findLead(w, e.lead)?.name} · {e.text}
                  </span>
                  <small>
                    {dateBR(e.at)} {e.at.slice(11)}
                  </small>
                </div>
              ))}
            {!period.length && <p>Sem movimentações no período.</p>}
          </div>
        </Panel>
      )}
    </Page>
  )
}
export function Commissions() {
  const { w, open } = useCRM()
  const { selector, month } = useMonth()
  const info = monthly(w.sales, w.rules, month)
  const paid = w.payouts[month] ?? 0
  const [input, set] = useState("")
  const rule = policyFor(w.rules, month)
  let ticket = 0,
    valid = true
  try {
    ticket = cents(input)
  } catch {
    valid = false
  }
  const future = simulate(info.revenue, ticket, rule)
  const year = month.slice(0, 4)
  const rows = Array.from({ length: 12 }, (_, i) => {
    const period = year + "-" + String(i + 1).padStart(2, "0")
    const data = monthly(w.sales, w.rules, period)
    return { ...data, date: period.slice(5), period, commission: data.earned }
  })
  const before = monthly(w.sales, w.rules, format(addMonths(parseISO(month + "-01"), -1), "yyyy-MM")).earned
  return (
    <Page
      title="Comissões"
      subtitle="Alíquota retroativa sobre o faturamento confirmado do mês."
      tools={
        <>
          {selector}
          <button onClick={() => open({ kind: "rule" })}>
            <SlidersHorizontal />
            Configurar faixas
          </button>
        </>
      }
    >
      <Stats
        items={[
          ["Faturamento elegível", brl(info.revenue)],
          ["Comissão acumulada", brl(info.earned)],
          ["Alíquota atual", info.rate / 100 + "%"],
          ["Para a próxima faixa", info.next ? brl(info.remaining) : "Faixa máxima"],
        ]}
      />
      <div className="pair">
        <Panel title="Simulador de comissão">
          <div className="pad stack">
            <Field title="Valor da próxima venda (R$)">
              <input
                value={input}
                onChange={(e) => set(e.target.value)}
                inputMode="decimal"
                placeholder="Ex. 810,00"
              />
            </Field>
            {!valid ? (
              <p className="red">Confira o valor digitado.</p>
            ) : (
              <>
                <div className="split">
                  Faturamento projetado<b>{brl(future.revenue)}</b>
                </div>
                <div className="split">
                  Nova alíquota<b>{future.rate / 100}%</b>
                </div>
                <div className="split">
                  Comissão projetada<b>{brl(future.earned)}</b>
                </div>
                <div className="notice split">
                  Ganho adicional<strong className="green">{brl(future.gain)}</strong>
                </div>
                {info.next && ticket > 0 && (
                  <p>
                    Para atingir {info.next.rate / 100}% a partir do valor atual,{" "}
                    {future.salesNeeded === 1
                      ? "basta uma venda"
                      : "são necessárias " + future.salesNeeded + " vendas"}{" "}
                    desse valor.
                  </p>
                )}
                <small>
                  {future.next
                    ? "Após a venda, faltarão " +
                      brl(future.remaining) +
                      " para " +
                      future.next.rate / 100 +
                      "%."
                    : "Projeção na maior faixa."}
                </small>
              </>
            )}
          </div>
        </Panel>
        <Panel title="Recebimento da comissão" tools={<Coins />}>
          <Payout key={month + paid} period={month} paid={paid} earned={info.earned} />
          <div className="pad stack">
            <h2>Faixas em vigor</h2>
            {rule.tiers.map((t) => (
              <div className="split" key={t.from}>
                A partir de {brl(t.from)}
                <b>{t.rate / 100}%</b>
              </div>
            ))}
            <small>Variação em relação ao mês anterior · {brl(info.earned - before)}</small>
          </div>
        </Panel>
      </div>
      <Panel title={"Evolução anual · " + year}>
        <Chart rows={rows} mode="commission" empty={!rows.some((r) => r.earned)} />
      </Panel>
      <Panel title="Histórico mensal">
        <div className="scroll">
          <table>
            <thead>
              <tr>
                {["Mês", "Faturamento", "Alíquota", "Comissão", "Recebida", "Saldo"].map((n) => (
                  <th key={n}>{n}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.period}>
                  <td>{monthName(r.period)}</td>
                  <td>{brl(r.revenue)}</td>
                  <td>{r.rate / 100}%</td>
                  <td>{brl(r.earned)}</td>
                  <td>{brl(w.payouts[r.period] ?? 0)}</td>
                  <td>{brl(r.earned - (w.payouts[r.period] ?? 0))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </Page>
  )
}
function Payout({ period, paid, earned }: { period: string; paid: number; earned: number }) {
  const { save } = useCRM()
  const submit = useSubmit(async (d) => {
    await save({ type: "payout", value: cents(get(d, "paid")), period })
  })
  return (
    <form className="pad stack" onSubmit={submit}>
      <Field title="Total já recebido neste mês (R$)">
        <Money name="paid" value={paid} required />
      </Field>
      <div className="split">
        <span>
          {earned >= paid ? "Pendente" : "A compensar"} · {brl(Math.abs(earned - paid))}
        </span>
        <button>Atualizar</button>
      </div>
    </form>
  )
}
export function RuleForm() {
  const { w, save, open } = useCRM()
  const [tiers, set] = useState(w.rules.at(-1)!.tiers)
  const next = format(addMonths(parseISO(today()), 1), "yyyy-MM")
  const submit = useSubmit(async (d) => {
    if (
      await save({
        type: "rule",
        data: {
          since: get(d, "since"),
          tiers: tiers.map((_, i) => ({
            from: cents(get(d, "from" + i)),
            rate: cents(get(d, "rate" + i)),
          })),
        },
      })
    )
      open(null)
  })
  return (
    <Modal title="Configurar faixas" close={() => open(null)}>
      <form onSubmit={submit} className="form">
        <p className="full">
          Cada versão vale a partir do mês escolhido. As regras anteriores ficam preservadas.
        </p>
        {w.rules.slice(1).map((r) => (
          <small className="full" key={r.since}>
            {monthName(r.since)} ·{" "}
            {r.tiers.map((t) => brl(t.from) + " → " + t.rate / 100 + "%").join(" / ")}
          </small>
        ))}
        <Field title="Vigência" full>
          <input type="month" name="since" min={next} required defaultValue={next} />
        </Field>
        {tiers.map((t, i) => (
          <div className="row2 full" key={i}>
            <Field title="A partir de (R$)">
              <Money name={"from" + i} required value={t.from} />
            </Field>
            <Field title="Percentual (%)">
              <Money name={"rate" + i} required value={t.rate} />
            </Field>
          </div>
        ))}
        <button
          type="button"
          disabled={tiers.length === 10}
          onClick={() => set([...tiers, { from: 0, rate: 0 }])}
        >
          Adicionar faixa
        </button>
        <button type="button" disabled={tiers.length === 1} onClick={() => set(tiers.slice(0, -1))}>
          Remover última
        </button>
        <Buttons label="Salvar versão" />
      </form>
    </Modal>
  )
}
function useGoal(period: string) {
  const { w } = useCRM()
  return (
    w.goals.find((g) => g.period === period) ?? {
      period,
      revenue: 0,
      commission: 0,
      annual: w.goals.find((g) => g.period.startsWith(period.slice(0, 4)))?.annual ?? 0,
    }
  )
}
export function GoalsForm({ period }: { period: string }) {
  const goal = useGoal(period)
  const { save, open } = useCRM()
  const submit = useSubmit(async (d) => {
    if (
      await save({
        type: "goals",
        data: {
          period,
          revenue: cents(get(d, "revenue")),
          annual: cents(get(d, "annual")),
          commission: cents(get(d, "commission")),
        },
      })
    )
      open(null)
  })
  return (
    <Modal title={"Metas · " + monthName(period)} close={() => open(null)}>
      <form className="form" onSubmit={submit}>
        <Field title="Faturamento mensal (R$)" full>
          <Money name="revenue" value={goal.revenue || undefined} />
        </Field>
        <Field title="Comissão mensal (R$)" full>
          <Money name="commission" value={goal.commission || undefined} />
        </Field>
        <Field title="Faturamento anual (R$)" full>
          <Money name="annual" value={goal.annual || undefined} />
        </Field>
        <Buttons />
      </form>
    </Modal>
  )
}
export function Goals() {
  const { w, open } = useCRM()
  const { selector, month } = useMonth()
  const goal = useGoal(month)
  const info = monthly(w.sales, w.rules, month)
  const year = totals(w.sales.filter((s) => s.date.startsWith(month.slice(0, 4))))
  const current = month === today().slice(0, 7)
  const projected = current
    ? ratio(info.revenue, getDaysInMonth(parseISO(today())), Number(today().slice(-2)))
    : info.revenue
  return (
    <Page
      title="Metas"
      subtitle={monthName(month)}
      tools={
        <>
          {selector}
          <button className="primary" onClick={() => open({ kind: "goals", period: month })}>
            <Target />
            Definir metas
          </button>
        </>
      }
    >
      <Stats
        items={[
          ["Ticket médio", brl(info.ticket)],
          [current ? "Projeção mensal" : "Faturamento mensal", brl(projected)],
          [
            "Vendas até a meta",
            info.ticket && goal.revenue
              ? Math.ceil(Math.max(0, goal.revenue - info.revenue) / info.ticket)
              : "—",
          ],
        ]}
      />
      {(
        [
          ["Faturamento mensal", info.revenue, goal.revenue],
          ["Comissão mensal", info.earned, goal.commission],
          ["Faturamento anual", year.revenue, goal.annual],
        ] as const
      ).map(([title, value, target]) => (
        <Panel title={title} key={title}>
          <div className="pad stack">
            <div className="split">
              <strong>
                {brl(value)} / {target ? brl(target) : "Defina a meta"}
              </strong>
              <span>{target ? Math.round((value / target) * 100) + "%" : "—"}</span>
            </div>
            <progress value={value} max={target || 1} />
            {!!target && <small>Restam {brl(Math.max(0, target - value))}</small>}
          </div>
        </Panel>
      ))}
    </Page>
  )
}
