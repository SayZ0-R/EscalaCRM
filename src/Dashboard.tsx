import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import {
  differenceInCalendarDays,
  eachDayOfInterval,
  eachMonthOfInterval,
  parseISO,
  format,
  subDays,
  subMonths,
} from "date-fns"
import {
  Wallet,
  Coins,
  ShoppingBag,
  Ticket,
  ArrowRight,
  ArrowDownRight,
  ArrowUpRight,
  Upload,
  ChartNoAxesCombined,
  Target,
  Plus,
  CalendarClock,
  TrendingUp,
  Pencil,
} from "lucide-react"
import { today, iso, dateBR, monthName, timeNow } from "../shared/dates"
import { findLead, nextTasks, priorities, potential } from "../shared/model"
import { brl, monthly, rangeCommission, sum, totals } from "../shared/finance"
import { Add, Empty, Page, Panel, Person, useCRM, usePeriod } from "./core"
import { SaleTable } from "./Commercial"
import { TaskList } from "./Activity"
function Metric({
  label,
  value,
  prior,
  icon: Icon,
  color,
  count = false,
}: {
  label: string
  value: number
  prior: number
  icon: typeof Coins
  color: string
  count?: boolean
}) {
  const percent = prior ? Math.round(((value - prior) * 1000) / prior) / 10 : null
  return (
    <section className="panel metric">
      <div>
        <span className={"tile " + color}>
          <Icon />
        </span>
        {label}
      </div>
      <strong>{count ? value : brl(value)}</strong>
      <small>
        {percent === null ? (
          {
            Faturamento: "Vendas confirmadas",
            "Comissão acumulada": "Sobre vendas elegíveis",
            "Vendas realizadas": "Confirmações no período",
            "Ticket médio": "Valor médio por venda",
          }[label]
        ) : (
          <>
            <b className={percent >= 0 ? "green" : "red"}>
              {percent >= 0 ? <ArrowUpRight /> : <ArrowDownRight />}
              {Math.abs(percent).toLocaleString("pt-BR")}%
            </b>{" "}
            vs. período anterior
          </>
        )}
      </small>
    </section>
  )
}
export function Chart({
  rows,
  empty,
  mode = "revenue",
}: {
  rows: { date: string; revenue: number; commission: number }[]
  empty: boolean
  mode?: string
}) {
  const field = mode === "commission" ? "commission" : "revenue"
  const color = field === "commission" ? "#28c68b" : "#438bff"
  return (
    <div className="graph">
      <ResponsiveContainer width="100%" height="100%" minWidth={1}>
        <AreaChart data={rows} margin={{ top: 12, right: 14, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={"fill" + field} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity=".32" />
              <stop offset="100%" stopColor={color} stopOpacity=".01" />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 4" />
          <XAxis
            dataKey="date"
            axisLine={false}
            tickLine={false}
            minTickGap={20}
            tickMargin={10}
            tick={{ fill: "var(--muted)", fontSize: 11 }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tickMargin={8}
            width={74}
            tick={{ fill: "var(--muted)", fontSize: 11 }}
            tickFormatter={(v: number) =>
              empty
                ? ""
                : "R$ " +
                  (v / 100).toLocaleString("pt-BR", {
                    notation: v >= 100000 ? "compact" : "standard",
                    maximumFractionDigits: 2,
                  })
            }
          />
          {!empty && (
            <Tooltip
              content={({ active, payload, label }) =>
                active && payload?.length ? (
                  <div className="chartTip">
                    <small>{label}</small>
                    <b>{brl(Number(payload[0].value))}</b>
                  </div>
                ) : null
              }
            />
          )}
          <Area
            dataKey={field}
            type="monotone"
            stroke={empty ? "transparent" : color}
            strokeWidth={2.5}
            fill={"url(#fill" + field + ")"}
            isAnimationActive={false}
            dot={rows.length === 1}
            activeDot={{ r: 4, fill: color }}
          />
        </AreaChart>
      </ResponsiveContainer>
      {empty && (
        <Empty
          icon={<ChartNoAxesCombined />}
          title="Ainda não há vendas confirmadas"
          hint="A evolução aparece após a primeira confirmação."
        />
      )}
    </div>
  )
}
function GoalRing() {
  const { w, open } = useCRM()
  const month = today().slice(0, 7)
  const current = monthly(w.sales, w.rules, month)
  const target = w.goals.find((g) => g.period === month)?.revenue ?? 0
  const percent = target ? (100 * current.revenue) / target : 0
  const edit = () => open({ kind: "goals", period: month })
  return (
    <Panel
      title="Meta mensal"
      cls="goalPanel"
      tools={
        <button className="icon" title="Editar meta mensal" onClick={edit}>
          <Pencil />
        </button>
      }
    >
      <div className="gauge">
        <svg viewBox="0 0 222 128" aria-hidden="true">
          <path d="M 14 111 A 97 97 0 0 1 208 111" pathLength="100" stroke="var(--track)" />
          <path
            d="M 14 111 A 97 97 0 0 1 208 111"
            pathLength="100"
            stroke="var(--accent)"
            strokeDasharray={Math.min(percent, 100) + " 100"}
            strokeLinecap="round"
          />
        </svg>
        <div>
          <b>{percent.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%</b>
          <small>{monthName(month)}</small>
        </div>
      </div>
      <div className="goalSummary">
        <span>
          Realizado<b>{brl(current.revenue)}</b>
        </span>
        <span>
          Meta<b>{target ? brl(target) : "Não definida"}</b>
        </span>
      </div>
      {target ? (
        <p className="goalFoot">
          {current.revenue >= target
            ? "Meta atingida"
            : brl(target - current.revenue) + " para atingir a meta"}
        </p>
      ) : (
        <button className="link goalFoot" onClick={edit}>
          <Target />
          Definir meta
        </button>
      )}
    </Panel>
  )
}
export function Dashboard() {
  const { w, open } = useCRM()
  const navigate = useNavigate()
  const { selector, start, end, period } = usePeriod()
  const [mode, setMode] = useState("revenue")
  const from = parseISO(start),
    to = parseISO(end)
  const days = differenceInCalendarDays(to, from) + 1
  const byMonth = days > 92
  const first = period === "Este mês" || period === "Mês anterior"
  const previousStart = iso(
    first ? subMonths(from, 1) : period === "Este ano" ? subMonths(from, 12) : subDays(from, days),
  )
  const previousEnd =
    period === "Mês anterior"
      ? iso(subDays(from, 1))
      : iso(first ? subMonths(to, 1) : period === "Este ano" ? subMonths(to, 12) : subDays(from, 1))
  function summary(a: string, b: string) {
    const sales = w.sales.filter((s) => s.date >= a && s.date <= b)
    return { ...totals(sales), sales, commission: rangeCommission(w.sales, w.rules, a, b) }
  }
  const info = summary(start, end)
  const prior = summary(previousStart, previousEnd)
  const range = { start: from, end: to }
  const labels = byMonth ? eachMonthOfInterval(range) : eachDayOfInterval(range)
  const rows = labels.map((d) => {
    const prefix = iso(d).slice(0, byMonth ? 7 : 10)
    const date = byMonth ? format(d, "MM/yy") : format(d, "dd/MM")
    const a = prefix < start ? start : prefix
    const b = byMonth && prefix + "-31" < end ? prefix + "-31" : byMonth ? end : prefix
    const item = summary(a, b)
    return { date, revenue: item.revenue, commission: item.commission }
  })
  const courses = new Map<string, number>()
  info.sales
    .filter((s) => s.status === "Confirmada")
    .forEach((s) => courses.set(s.course, (courses.get(s.course) ?? 0) + s.total))
  const opportunities = priorities(w)
  const hour = Number(timeNow().slice(11, 13))
  const weekday = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "America/Sao_Paulo",
  }).format(new Date())
  return (
    <Page
      title="Visão geral"
      subtitle={
        (hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite") +
        ", " +
        w.profile.name.split(" ")[0] +
        "! Hoje é " +
        weekday +
        "."
      }
      tools={
        <>
          {selector}
          <button onClick={() => navigate("/importar")}>
            <Upload />
            Importar leads
          </button>
          <Add onClick={() => open({ kind: "sale" })}>Nova venda</Add>
        </>
      }
    >
      <div className="metrics">
        <Metric label="Faturamento" icon={Wallet} color="blue" value={info.revenue} prior={prior.revenue} />
        <Metric
          label="Comissão acumulada"
          icon={Coins}
          color="green"
          value={info.commission}
          prior={prior.commission}
        />
        <Metric
          label="Vendas realizadas"
          icon={ShoppingBag}
          color="violet"
          value={info.count}
          prior={prior.count}
          count
        />
        <Metric label="Ticket médio" icon={Ticket} color="amber" value={info.ticket} prior={prior.ticket} />
      </div>
      <div className="pair dash">
        <Panel
          title={mode === "revenue" ? "Evolução do faturamento" : "Evolução das comissões"}
          tools={
            <div className="segment">
              <button className={mode === "revenue" ? "chosen" : ""} onClick={() => setMode("revenue")}>
                Faturamento
              </button>
              <button
                className={mode === "commission" ? "chosen" : ""}
                onClick={() => setMode("commission")}
              >
                Comissão
              </button>
            </div>
          }
        >
          <div className="legend">
            <i className={mode === "commission" ? "green" : "blue"} />
            {byMonth ? "Total mensal" : "Total diário"}{" "}
            <span>
              {dateBR(start)} a {dateBR(end)}
            </span>
          </div>
          <Chart rows={rows} empty={!info.count} mode={mode} />
        </Panel>
        <GoalRing />
      </div>
      <div className="pair dash">
        <Panel
          title="Últimas vendas"
          tools={
            <Link to="/vendas">
              Ver todas
              <ArrowRight />
            </Link>
          }
        >
          {info.sales.length ? (
            <SaleTable
              sales={info.sales.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5)}
              compact
            />
          ) : (
            <Empty
              icon={<ShoppingBag />}
              title="Nenhuma venda neste período"
              action={
                <button className="link" onClick={() => open({ kind: "sale" })}>
                  <Plus />
                  Registrar venda
                </button>
              }
            />
          )}
        </Panel>
        <Panel
          title="Próximos retornos"
          tools={
            <Link to="/agenda">
              Ver agenda
              <ArrowRight />
            </Link>
          }
        >
          {nextTasks(w).length ? (
            <TaskList tasks={nextTasks(w).slice(0, 4)} compact />
          ) : (
            <Empty
              icon={<CalendarClock />}
              title="Nenhum retorno agendado"
              action={
                <button className="link" onClick={() => open({ kind: "task" })}>
                  <Plus />
                  Agendar retorno
                </button>
              }
            />
          )}
        </Panel>
      </div>
      <div className="pair">
        <Panel title="Vendas por curso">
          {courses.size ? (
            <div className="pad stack">
              {[...courses]
                .sort((a, b) => b[1] - a[1])
                .slice(0, 8)
                .map(([name, value]) => (
                  <div key={name}>
                    <div className="split">
                      <b>{name}</b>
                      <span>{brl(value)}</span>
                    </div>
                    <progress value={value} max={info.revenue} />
                  </div>
                ))}
            </div>
          ) : (
            <Empty title="Sem vendas para distribuir" icon={<TrendingUp />} />
          )}
        </Panel>
        <Panel
          title="Oportunidades prioritárias"
          tools={
            <Link to="/oportunidades">
              Ver todas
              <ArrowRight />
            </Link>
          }
        >
          <div className="pad stack">
            <div className="split">
              <span>Potencial em negociação</span>
              <strong>{brl(sum(potential(w), (l) => l.value))}</strong>
            </div>
            {opportunities.slice(0, 5).map(({ lead, reason }) => (
              <div key={lead.id} className="split">
                <Person lead={findLead(w, lead.id)} detail={reason} />
                <b>{brl(lead.value)}</b>
              </div>
            ))}
            {!opportunities.length && (
              <button onClick={() => open({ kind: "lead" })}>
                <Plus />
                Cadastrar lead
              </button>
            )}
          </div>
        </Panel>
      </div>
    </Page>
  )
}
