import { useState } from "react"
import { useForm } from "react-hook-form"
import { useNavigate } from "react-router-dom"
import {
  Archive,
  ArrowDown,
  ArrowUp,
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  Columns3,
  Download,
  ExternalLink,
  FileText,
  GripVertical,
  LayoutGrid,
  MessageCircle,
  Pencil,
  Plus,
  RotateCcw,
  Settings2,
  ShoppingBag,
  Sparkles,
  Table2,
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react"
import {
  leadForm,
  temperatures,
  displayPhone,
  key,
  nextTasks,
  canOffer,
  priorities,
  findLead,
  phone,
  type Lead,
  courseLabel,
} from "../shared/model"
import { brl, cents, moneyInput, sum, closed } from "../shared/finance"
import { dateBR } from "../shared/dates"
import {
  Add,
  Avatar,
  Badge,
  Buttons,
  Empty,
  Field,
  fileURL,
  get,
  Modal,
  Page,
  Panel,
  Person,
  SearchBox,
  useCRM,
  useSubmit,
} from "./core"
import { Money, SaleTable } from "./Commercial"
import { TaskList, Messages } from "./Activity"
import { download } from "./export"

const details = [
  ["whatsapp", "WhatsApp"],
  ["city", "Cidade"],
  ["uf", "UF"],
  ["category", "Categoria"],
  ["education", "Escolaridade"],
  ["experience", "Experiência profissional"],
  ["area", "Área de atuação"],
  ["company", "Empresa"],
  ["owner", "Responsável"],
  ["tags", "Tags"],
  ["objection", "Objeção principal"],
] as const
export function LeadForm({ id }: { id?: string }) {
  const { w, save, open, notify } = useCRM()
  const old = findLead(w, id ?? "")
  const { register, watch } = useForm({
    defaultValues: { email: old?.email ?? "", phone: old ? displayPhone(old.phone) : "" },
  })
  const email = watch("email"),
    number = phone(watch("phone"))
  const conflict = w.leads.find(
    (l) => l.id !== id && number && (l.phone === number || l.whatsapp === number),
  )
  const same = w.leads.find((l) => l.id !== id && email && key(l.email) === key(email))
  const submit = useSubmit(async (d) => {
    const parsed = leadForm.safeParse({
      ...Object.fromEntries(d),
      value: cents(get(d, "value")),
      score: get(d, "score") ? Number(get(d, "score")) : null,
    })
    if (!parsed.success) {
      notify("Confira o nome, o telefone com DDD, o e-mail e os demais campos.", true)
      return
    }
    if (await save({ type: "lead", id, data: parsed.data, acceptEmail: d.has("accept") }, "Lead salvo"))
      open(id ? { kind: "detail", id } : null)
  })
  return (
    <Modal title={old ? "Editar lead" : "Novo lead"} close={() => open(null)} wide>
      <form className="form" onSubmit={submit}>
        <Field title="Nome completo">
          <input
            required
            name="name"
            minLength={2}
            maxLength={160}
            defaultValue={old?.name}
            placeholder="Nome do cliente"
          />
        </Field>
        <Field title="Telefone">
          <input {...register("phone")} type="tel" placeholder="(11) 99999-9999" required />
        </Field>
        {conflict && (
          <p className="full red">
            Telefone já cadastrado para {conflict.name}
            {conflict.archived ? " (arquivado)" : ""}.
          </p>
        )}
        <Field title="E-mail">
          <input {...register("email")} type="email" placeholder="nome@exemplo.com" />
        </Field>
        <Field title="Curso de interesse">
          <input name="course" list="lead-courses" defaultValue={old?.course} />
          <datalist id="lead-courses">
            {w.courses?.map((c) => (
              <option key={courseLabel(c)} value={courseLabel(c)} />
            ))}
          </datalist>
        </Field>
        {same && (
          <label className="full check">
            <input type="checkbox" required name="accept" />
            Confirmo o uso do mesmo e-mail de {same.name}.
          </label>
        )}
        <Field title="Valor da proposta (R$)">
          <Money name="value" value={old?.value || undefined} />
        </Field>
        <Field title="Origem">
          <input name="source" defaultValue={old?.source} />
        </Field>
        <Field title="Etapa">
          <select name="stage" defaultValue={old?.stage ?? "new"}>
            {w.stages
              .filter((s) => (old?.stage === "won" ? s.id === "won" : s.id !== "won"))
              .map((s) => (
                <option value={s.id} key={s.id}>
                  {s.name}
                </option>
              ))}
          </select>
        </Field>
        <Field title="Temperatura">
          <select name="temperature" defaultValue={old?.temperature}>
            {temperatures.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </Field>
        <details className="full">
          <summary>Dados adicionais e qualificação</summary>
          <div className="row2">
            {details.map(([name, title]) => (
              <Field title={title} key={name}>
                <input
                  name={name}
                  defaultValue={old?.[name] ?? (name === "owner" ? w.profile.name : "")}
                  maxLength={name === "uf" ? 2 : 160}
                />
              </Field>
            ))}
            <Field title="Pontuação comercial (0 a 100)">
              <input type="number" name="score" defaultValue={old?.score ?? ""} min={0} max={100} />
            </Field>
          </div>
        </details>
        <Field title="Observações" full>
          <textarea name="notes" rows={3} defaultValue={old?.notes} />
        </Field>
        <Buttons label={old ? "Salvar alterações" : "Cadastrar lead"} />
      </form>
    </Modal>
  )
}
export function WhatsApp({ lead, text = "" }: { lead: Lead; text?: string }) {
  const { w } = useCRM()
  if (!canOffer(w, lead)) return <small>Contato comercial restrito</small>
  return (
    <a
      className="button"
      target="_blank"
      rel="noopener noreferrer"
      href={
        "https://wa.me/" +
        (lead.whatsapp || lead.phone).slice(1) +
        (text ? "?text=" + encodeURIComponent(text) : "")
      }
    >
      <MessageCircle />
      WhatsApp
      <ExternalLink />
    </a>
  )
}
function useMove() {
  const { open, save, w, notify } = useCRM()
  return (ids: string[], stage: string) => {
    if (!ids.length || !stage) return
    if (stage === "won") {
      if (ids.length !== 1) {
        notify("Confirme uma venda de cada vez.", true)
        return
      }
      if (findLead(w, ids[0])?.stage === "won") return
      const previous = w.sales.find((s) => s.lead === ids[0] && !closed(s))
      open({ kind: "sale", lead: ids[0], id: previous?.id })
    } else if (stage === "lost") open({ kind: "loss", ids })
    else void save({ type: "move", ids, stage }, "Etapa atualizada")
  }
}
export function Loss({ ids }: { ids: string[] }) {
  const { open, save } = useCRM()
  const submit = useSubmit(async (d) => {
    if (await save({ type: "move", stage: "lost", ids, reason: get(d, "reason") })) open(null)
  })
  return (
    <Modal title="Marcar como perdida" close={() => open(null)}>
      <form className="form" onSubmit={submit}>
        <Field title="Motivo da perda (opcional)" full>
          <input name="reason" maxLength={160} />
        </Field>
        <Buttons label="Confirmar perda" />
      </form>
    </Modal>
  )
}
function StagePicker({ lead }: { lead: Lead }) {
  const { w } = useCRM(),
    move = useMove()
  return (
    <select
      aria-label={"Etapa de " + lead.name}
      value={lead.stage}
      onChange={(e) => move([lead.id], e.target.value)}
      disabled={lead.stage === "won" || lead.archived}
    >
      {w.stages.map((s) => (
        <option key={s.id} value={s.id}>
          {s.name}
        </option>
      ))}
    </select>
  )
}
export function Leads() {
  const { w, open, save, notify } = useCRM()
  const navigate = useNavigate(),
    move = useMove()
  const [cards, setCards] = useState(false),
    [page, setPage] = useState(0)
  const [query, setQuery] = useState(""),
    [stage, setStage] = useState(""),
    [temperature, setTemp] = useState(""),
    [order, setOrder] = useState("Recentes"),
    [archived, setArchived] = useState(false)
  const [selected, setSelected] = useState<string[]>([])
  const [hidden, setHidden] = useState<string[]>(() => JSON.parse(localStorage.columns ?? "[]"))
  const columns = ["Telefone", "Curso", "Etapa", "Temperatura", "Proposta", "Próximo retorno", "Origem"]
  function reset() {
    setPage(0)
    setSelected([])
  }
  const search = key(query)
  const list = w.leads.filter(
    (l) =>
      l.archived === archived &&
      (!temperature || l.temperature === temperature) &&
      (!stage || l.stage === stage) &&
      (key([l.name, l.email, l.phone, l.city, l.course, l.owner, l.tags, l.source].join(" ")).includes(
        search,
      ) ||
        (/\d{2}/.test(search) && l.phone.includes(search.replace(/\D/g, "")))),
  )
  if (order === "Nome") list.sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))
  if (order === "Maior proposta") list.sort((a, b) => b.value - a.value)
  const max = Math.max(0, Math.ceil(list.length / 15) - 1)
  const current = Math.min(page, max)
  const visible = list.slice(current * 15, current * 15 + 15)
  const chosen = list.filter((l) => selected.includes(l.id))
  const tasks = nextTasks(w)
  const stageName = (l: Lead) => w.stages.find((s) => s.id === l.stage)?.name ?? ""
  async function exportFile(xlsx: boolean) {
    const rows = chosen.length ? chosen : list
    try {
      await download(
        "leads",
        [
          [
            "Nome",
            "Telefone",
            "WhatsApp",
            "E-mail",
            "Cidade",
            "UF",
            "Curso",
            "Categoria",
            "Etapa",
            "Temperatura",
            "Valor",
            "Origem",
            "Tags",
            "Observações",
          ],
          ...rows.map((l) => [
            l.name,
            l.phone.slice(1),
            l.whatsapp.slice(1),
            l.email,
            l.city,
            l.uf,
            l.course,
            l.category,
            stageName(l),
            l.temperature,
            moneyInput(l.value),
            l.source,
            l.tags,
            l.notes,
          ]),
        ],
        xlsx,
      )
    } catch {
      notify("Erro ao preparar a exportação.", true)
    }
  }
  const check = (l: Lead) => (
    <input
      type="checkbox"
      aria-label={"Selecionar " + l.name}
      checked={selected.includes(l.id)}
      onChange={(e) =>
        setSelected(e.target.checked ? [...selected, l.id] : selected.filter((id) => id !== l.id))
      }
    />
  )
  function cells(l: Lead) {
    const next = tasks.find((t) => t.lead === l.id)
    return [
      displayPhone(l.phone),
      l.course || "—",
      <StagePicker lead={l} />,
      <Badge value={l.temperature} />,
      brl(l.value),
      next ? dateBR(next.when) : "—",
      l.source || "—",
    ]
  }
  return (
    <Page
      title="Leads"
      subtitle={
        list.length +
        (list.length === 1 ? " contato" : " contatos") +
        " · " +
        (archived ? "Arquivados" : "Ativos")
      }
      tools={
        <>
          <button onClick={() => navigate("/importar")}>
            <Upload />
            Importar leads
          </button>
          <Add onClick={() => open({ kind: "lead" })}>Novo lead</Add>
        </>
      }
    >
      <Panel>
        <div className="toolbar">
          <SearchBox
            value={query}
            set={(v) => {
              reset()
              setQuery(v)
            }}
            placeholder="Buscar nome, curso, origem ou telefone"
          />
          <select
            aria-label="Filtrar etapa"
            value={stage}
            onChange={(e) => {
              reset()
              setStage(e.target.value)
            }}
          >
            <option value="">Todas as etapas</option>
            {w.stages.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          <select
            aria-label="Filtrar temperatura"
            value={temperature}
            onChange={(e) => {
              reset()
              setTemp(e.target.value)
            }}
          >
            <option value="">Temperatura</option>
            {temperatures.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <select
            aria-label="Ordenação"
            value={order}
            onChange={(e) => {
              reset()
              setOrder(e.target.value)
            }}
          >
            {["Recentes", "Nome", "Maior proposta"].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <button
            aria-pressed={archived}
            onClick={() => {
              reset()
              setArchived(!archived)
            }}
          >
            <Archive />
            {archived ? "Ver ativos" : "Arquivados"}
          </button>
          <div className="segment">
            <button title="Tabela" className={!cards ? "chosen" : ""} onClick={() => setCards(false)}>
              <Table2 />
            </button>
            <button title="Cards" className={cards ? "chosen" : ""} onClick={() => setCards(true)}>
              <LayoutGrid />
            </button>
          </div>
        </div>
        <div className="toolbar second">
          <details>
            <summary>Colunas</summary>
            <div className="tools">
              {columns.map((c) => (
                <label key={c} className="check">
                  <input
                    type="checkbox"
                    checked={!hidden.includes(c)}
                    onChange={() => {
                      const cols = hidden.includes(c) ? hidden.filter((v) => v !== c) : [...hidden, c]
                      setHidden(cols)
                      localStorage.columns = JSON.stringify(cols)
                    }}
                  />
                  {c}
                </label>
              ))}
            </div>
          </details>
          <div className="spacer" />
          <button disabled={!list.length} onClick={() => exportFile(false)}>
            <Download />
            CSV
          </button>
          <button disabled={!list.length} onClick={() => exportFile(true)}>
            <Download />
            XLSX
          </button>
        </div>
        {chosen.length > 0 && (
          <div className="toolbar notice">
            <b>{chosen.length} selecionado(s)</b>
            {!archived && (
              <select
                aria-label="Mover em lote"
                value=""
                onChange={(e) =>
                  move(
                    chosen.map((l) => l.id),
                    e.target.value,
                  )
                }
              >
                <option value="">Mover para…</option>
                {w.stages.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            )}
            <button
              onClick={() =>
                open({
                  kind: "confirm",
                  title: archived ? "Restaurar leads?" : "Arquivar leads?",
                  body: chosen.length + " lead(s) serão atualizados.",
                  action: async () => {
                    const ok = await save({
                      type: "archive",
                      ids: chosen.map((l) => l.id),
                      archived: !archived,
                    })
                    if (ok) reset()
                    return ok
                  },
                })
              }
            >
              {archived ? "Restaurar" : "Arquivar"}
            </button>
            <button className="link" onClick={reset}>
              Limpar seleção
            </button>
          </div>
        )}
        {!list.length ? (
          <Empty
            icon={<Users />}
            title="Nenhum lead encontrado"
            hint="Ajuste os filtros ou adicione um contato."
            action={<Add onClick={() => open({ kind: "lead" })}>Novo lead</Add>}
          />
        ) : cards ? (
          <div className="cards pad">
            {visible.map((l) => (
              <div className="box stack" key={l.id}>
                <div className="split">
                  <Person lead={l} detail={l.course} />
                  {check(l)}
                </div>
                <div className="split">
                  <Badge value={l.temperature} />
                  <b>{brl(l.value)}</b>
                </div>
                <StagePicker lead={l} />
              </div>
            ))}
          </div>
        ) : (
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>
                    <input
                      type="checkbox"
                      aria-label="Selecionar página"
                      checked={visible.every((l) => selected.includes(l.id))}
                      onChange={(e) =>
                        setSelected(
                          e.target.checked
                            ? [...new Set([...selected, ...visible.map((l) => l.id)])]
                            : selected.filter((id) => !visible.some((l) => l.id === id)),
                        )
                      }
                    />
                  </th>
                  <th>Nome</th>
                  {columns
                    .filter((c) => !hidden.includes(c))
                    .map((c) => (
                      <th key={c}>{c}</th>
                    ))}
                </tr>
              </thead>
              <tbody>
                {visible.map((l) => (
                  <tr key={l.id}>
                    <td>{check(l)}</td>
                    <td>
                      <Person lead={l} detail={l.email} />
                    </td>
                    {cells(l).map((value, i) =>
                      hidden.includes(columns[i]) ? null : <td key={columns[i]}>{value}</td>,
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="toolbar">
          <small>
            Página {current + 1} de {max + 1}
          </small>
          <div className="spacer" />
          <button title="Anterior" disabled={!current} onClick={() => setPage(current - 1)}>
            <ChevronLeft />
          </button>
          <button title="Próxima" disabled={current === max} onClick={() => setPage(current + 1)}>
            <ChevronRight />
          </button>
        </div>
      </Panel>
    </Page>
  )
}
export function LeadPanel({ id }: { id: string }) {
  const { w, save, open } = useCRM()
  const [tab, set] = useState("Resumo")
  const l = findLead(w, id)
  const close = () => open(null)
  if (!l)
    return (
      <Modal title="Lead indisponível" close={close}>
        <p className="pad">Reabra a lista de contatos.</p>
      </Modal>
    )
  return (
    <Modal title="Detalhes do lead" drawer close={close}>
      <div className="pad stack">
        <div className="identity">
          <Avatar name={l.name} />
          <div>
            <h2>{l.name}</h2>
            <small>{displayPhone(l.phone)}</small>
          </div>
          <Badge value={l.temperature} />
        </div>
        {!l.archived ? (
          <div className="tools">
            {canOffer(w, l) && (
              <>
                <button onClick={() => open({ kind: "quote", id })}>Gerar proposta comercial</button>
                <button onClick={() => open({ kind: "invite", id })}>Gerar cadastro reserva</button>
              </>
            )}
            <WhatsApp lead={l} />
            <button onClick={() => open({ kind: "lead", id })}>
              <Pencil />
              Editar
            </button>
            <button onClick={() => open({ kind: "task", lead: id, task: "Follow-up" })}>
              <CalendarPlus />
              Agendar
            </button>
            <button className="primary" onClick={() => open({ kind: "sale", lead: id })}>
              <ShoppingBag />
              Registrar venda
            </button>
          </div>
        ) : (
          <Badge value="Arquivado" />
        )}
        <div className="tabs">
          {[
            "Resumo",
            "Histórico",
            "Conversas",
            "Inteligência artificial",
            "Negociações",
            "Documentos",
            "Observações",
            "Follow-ups",
          ].map((t) => (
            <button key={t} className={tab === t ? "chosen" : ""} onClick={() => set(t)}>
              {t}
            </button>
          ))}
        </div>
        {tab === "Resumo" && (
          <>
            <StagePicker lead={l} />
            <div className="row2 facts">
              {[
                ["E-mail", l.email],
                ["Curso", l.course],
                ["Origem", l.source],
                ["Proposta", brl(l.value)],
                ["Cadastro", dateBR(l.created)],
                ["Pontuação", l.score === null ? "" : String(l.score) + "/100"],
                ...details.map(([name, title]) => [title, l[name]]),
              ].map(([k, v]) => (
                <div key={k}>
                  <small>{k}</small>
                  <b>{v || "—"}</b>
                </div>
              ))}
            </div>
            <div className="tools">
              <button
                onClick={() =>
                  open({
                    kind: "confirm",
                    title: l.archived ? "Restaurar contato?" : "Arquivar contato?",
                    body: "O histórico e as vendas serão preservados.",
                    action: () => save({ type: "archive", ids: [id], archived: !l.archived }),
                  })
                }
              >
                {l.archived ? <RotateCcw /> : <Archive />}
                {l.archived ? "Restaurar" : "Arquivar"}
              </button>
              {l.archived && (
                <button
                  className="red"
                  onClick={() =>
                    open({
                      kind: "confirm",
                      title: "Excluir definitivamente?",
                      body: "O cadastro e as anotações serão excluídos. A exclusão é bloqueada se houver vínculos.",
                      action: () => save({ type: "delete", id }),
                    })
                  }
                >
                  <Trash2 />
                  Excluir
                </button>
              )}
            </div>
          </>
        )}
        {tab === "Histórico" &&
          w.events
            .filter((e) => e.lead === id)
            .map((e, i) => (
              <div className="box" key={i}>
                <small>
                  {dateBR(e.at)} · {e.at.slice(11)}
                </small>
                <p>{e.text}</p>
              </div>
            ))}
        {tab === "Negociações" && (
          <>
            <p>Proposta atual · {brl(l.value)}</p>
            <SaleTable sales={w.sales.filter((s) => s.lead === id)} compact />
          </>
        )}
        {tab === "Observações" && (
          <p className="wrap">{l.notes || "Sem observações. Edite o cadastro para adicionar."}</p>
        )}
        {tab === "Follow-ups" && <TaskList tasks={w.tasks.filter((t) => t.lead === id)} />}
        {tab === "Conversas" && <Messages lead={l} />}
        {tab === "Inteligência artificial" && <Insights lead={l} />}
        {tab === "Documentos" && <Documents lead={l} />}
      </div>
    </Modal>
  )
}
function Documents({ lead }: { lead: Lead }) {
  const { w, notify, save, open } = useCRM()
  return (
    <>
      {!lead.archived && (
        <Field title="Anexar documento ou comprovante (PDF ou imagem, até 2 MB)">
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,application/pdf"
            onChange={async (e) => {
              const file = e.target.files?.[0]
              if (!file) return
              if (file.size > 2000000) return notify("O arquivo excede 2 MB.", true)
              await save({ type: "document", lead: lead.id, name: file.name, content: await fileURL(file) })
            }}
          />
        </Field>
      )}
      {w.documents
        .filter((d) => d.lead === lead.id)
        .map((d) => (
          <div className="split" key={d.id}>
            <a href={d.content} download={d.name}>
              <FileText />
              {d.name}
            </a>
            <button
              title="Excluir documento"
              onClick={() =>
                open({
                  kind: "confirm",
                  title: "Remover documento?",
                  body: d.name,
                  action: () => save({ type: "removeDocument", id: d.id }),
                })
              }
            >
              <Trash2 />
            </button>
          </div>
        ))}
    </>
  )
}
export function Insights({ lead: l }: { lead: Lead }) {
  const { w, save, ai, config, busy } = useCRM()
  if (!canOffer(w, l)) return <p>Contato comercial restrito.</p>
  const result = w.analyses[l.id]?.result
  const suggestion =
    result?.suggestion ||
    "Olá, " +
      l.name.split(" ")[0] +
      "! Podemos retomar nossa conversa sobre " +
      (l.course || "o curso") +
      "? Qual horário seria melhor para você?"
  return (
    <div className="stack">
      <h2>Sugestão de retorno</h2>
      <p>{suggestion}</p>
      <div className="tools">
        <WhatsApp lead={l} text={suggestion} />
        {config.ai && (
          <button disabled={busy} onClick={() => ai({ lead: l.id })}>
            <Sparkles />
            {busy ? "Analisando…" : "Analisar conversa"}
          </button>
        )}
      </div>
      <small>
        {config.ai
          ? "A análise envia as últimas mensagens, curso, observações e objeção à OpenAI. A pontuação é uma estimativa comercial."
          : "Sugestão local. Configure a OpenAI em Integrações para analisar as conversas."}
      </small>
      {result && (
        <>
          <h2>
            Última análise · {result.score ?? "—"}/100 · {result.temperature}
          </h2>
          <p>{result.summary}</p>
          {Object.entries({
            Intenção: result.intention,
            Objeções: result.objections,
            "Sinais positivos": result.positive,
            "Sinais negativos": result.negative,
            Curso: result.product,
            Orçamento: result.budget,
            Retorno: result.returnDate,
            "Próxima ação": result.action,
            Evidências: result.evidence,
            Confiança: result.confidence,
          }).map(([k, v]) => (
            <div key={k}>
              <small>{k}</small>
              <p>{(Array.isArray(v) ? v.join(" · ") : v) || "—"}</p>
            </div>
          ))}
          <button
            disabled={l.archived}
            onClick={() =>
              save({
                type: "lead",
                id: l.id,
                data: { ...l, score: result.score, temperature: result.temperature },
                acceptEmail: true,
              })
            }
          >
            Aplicar pontuação e temperatura
          </button>
        </>
      )}
    </div>
  )
}
export function Funnel() {
  const { w, open } = useCRM()
  const move = useMove()
  const [drag, setDrag] = useState("")
  const [over, setOver] = useState("")
  const tasks = nextTasks(w)
  return (
    <Page
      title="Funil de vendas"
      subtitle="Arraste os cartões ou use o seletor de etapa."
      tools={
        <>
          <button onClick={() => open({ kind: "stages" })}>
            <Settings2 />
            Etapas
          </button>
          <Add onClick={() => open({ kind: "lead" })}>Novo lead</Add>
        </>
      }
    >
      <div className="board">
        {w.stages.map((s) => {
          const list = w.leads.filter((l) => !l.archived && l.stage === s.id)
          return (
            <section
              key={s.id}
              className={"lane " + (over === s.id ? "over" : "")}
              onDragOver={(e) => {
                e.preventDefault()
                if (drag) setOver(s.id)
              }}
              onDrop={(e) => {
                e.preventDefault()
                if (drag) move([drag], s.id)
                setOver("")
                setDrag("")
              }}
            >
              <div className="split">
                <h2>{s.name}</h2>
                <small>{list.length}</small>
              </div>
              <small>
                {s.id === "won"
                  ? "Vendas confirmadas"
                  : s.id === "lost"
                    ? "Negociações perdidas"
                    : brl(sum(list, (l) => l.value)) + " em propostas"}
              </small>
              {list.map((l) => {
                const next = tasks.find((t) => t.lead === l.id)
                return (
                  <div
                    key={l.id}
                    className="box stack"
                    draggable={s.id !== "won"}
                    onDragStart={(e) => {
                      e.dataTransfer.setData("text/plain", l.id)
                      setDrag(l.id)
                    }}
                    onDragEnd={() => {
                      setDrag("")
                      setOver("")
                    }}
                  >
                    <div className="split">
                      <Person lead={l} detail={l.course} />
                      {w.analyses[l.id] ? <Sparkles className="violet" /> : <GripVertical />}
                    </div>
                    <div className="split">
                      <Badge value={l.temperature} />
                      <b>{brl(l.value)}</b>
                    </div>
                    {l.tags && <small>{l.tags}</small>}
                    {next && <small>Retorno · {dateBR(next.when)}</small>}
                    <StagePicker lead={l} />
                  </div>
                )
              })}
              {!list.length && <div className="placeholder">Sem leads</div>}
            </section>
          )
        })}
      </div>
    </Page>
  )
}
export function Stages() {
  const { w, save, open } = useCRM()
  const [list, set] = useState(w.stages)
  function move(i: number, d: number) {
    const next = list.slice()
    next.splice(i + d, 0, ...next.splice(i, 1))
    set(next)
  }
  return (
    <Modal title="Editar etapas" close={() => open(null)}>
      <div className="pad stack">
        {list.map((s, i) => (
          <div key={s.id} className="inline">
            <input
              aria-label="Nome da etapa"
              value={s.name}
              onChange={(e) => set(list.map((r, j) => (j === i ? { ...r, name: e.target.value } : r)))}
            />
            <button disabled={!i} title="Subir" onClick={() => move(i, -1)}>
              <ArrowUp />
            </button>
            <button disabled={i === list.length - 1} title="Descer" onClick={() => move(i, 1)}>
              <ArrowDown />
            </button>
            <button
              title="Excluir etapa"
              disabled={["won", "lost", "waiting", "new"].includes(s.id)}
              onClick={() => set(list.filter((r) => r !== s))}
            >
              <X />
            </button>
          </div>
        ))}
        <button onClick={() => set([...list, { name: "Nova etapa", id: crypto.randomUUID() }])}>
          <Plus />
          Adicionar etapa
        </button>
        <button
          className="primary"
          onClick={async () => {
            if (await save({ type: "stages", data: list })) open(null)
          }}
        >
          Salvar etapas
        </button>
      </div>
    </Modal>
  )
}
export function Opportunities() {
  const { w, open } = useCRM()
  const [reason, set] = useState("")
  const all = priorities(w)
  const list = all.filter((x) => !reason || x.reason === reason)
  return (
    <Page
      title="Oportunidades"
      subtitle="Prioridade por etapa, retorno, temperatura, pontuação e proposta."
      tools={
        <select value={reason} aria-label="Categoria de oportunidade" onChange={(e) => set(e.target.value)}>
          <option value="">Todas as categorias</option>
          {[...new Set(all.map((v) => v.reason))].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      }
    >
      {list.length ? (
        <div className="cards">
          {list.map(({ lead: l, reason, next }) => (
            <Panel key={l.id}>
              <div className="pad stack">
                <Person lead={l} detail={l.course} />
                <div className="split">
                  <Badge value={l.temperature} />
                  <strong>{brl(l.value)}</strong>
                </div>
                <b>{reason}</b>
                <small>
                  {next
                    ? dateBR(next.when) + " · " + next.title
                    : l.objection || w.stages.find((s) => s.id === l.stage)?.name}
                </small>
                <div className="tools">
                  <WhatsApp lead={l} />
                  <button onClick={() => open({ kind: "task", lead: l.id, task: "Follow-up" })}>
                    <CalendarPlus />
                    Retorno
                  </button>
                </div>
              </div>
            </Panel>
          ))}
        </div>
      ) : (
        <Panel>
          <Empty
            icon={<Columns3 />}
            title="Nenhuma oportunidade aberta"
            action={<Add onClick={() => open({ kind: "lead" })}>Novo lead</Add>}
          />
        </Panel>
      )}
    </Page>
  )
}
