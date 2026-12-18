import { useRef, useState } from "react"
import { Link } from "react-router-dom"
import {
  CalendarCheck,
  CalendarClock,
  Check,
  Circle,
  Database,
  MessageCircle,
  MessagesSquare,
  Moon,
  Pencil,
  RotateCcw,
  Send,
  Sparkles,
  Sun,
  Trash2,
} from "lucide-react"
import { timeNow, dateBR, today } from "../shared/dates"
import { findLead, key, type Task, type Lead } from "../shared/model"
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
  useSubmit,
} from "./core"
import { Insights, WhatsApp } from "./Leads"
export function TaskForm({ id, lead, kind }: { id?: string; lead?: string; kind?: string }) {
  const { w, open, save } = useCRM()
  const t = w.tasks.find((t) => t.id === id)
  const [type, setType] = useState<Task["kind"]>(
    t?.kind ?? (kind === "Follow-up" ? "Follow-up" : "Compromisso"),
  )
  const submit = useSubmit(async (d) => {
    if (
      await save(
        {
          type: "task",
          id,
          data: {
            title: get(d, "title"),
            when: get(d, "when"),
            lead: get(d, "lead"),
            kind: type,
            notes: get(d, "notes"),
          },
        },
        "Agenda atualizada",
      )
    )
      open(null)
  })
  return (
    <Modal
      title={id ? "Editar compromisso" : type === "Follow-up" ? "Novo follow-up" : "Novo compromisso"}
      close={() => open(null)}
    >
      <form className="form" onSubmit={submit}>
        <Field title="Título" full>
          <input
            name="title"
            required
            maxLength={160}
            defaultValue={t?.title ?? (lead ? "Retornar contato" : "")}
          />
        </Field>
        <Field title="Tipo">
          <select value={type} onChange={(e) => setType(e.target.value as Task["kind"])}>
            <option>Compromisso</option>
            <option>Follow-up</option>
          </select>
        </Field>
        <Field title="Data e hora (Brasília)">
          <input
            name="when"
            type="datetime-local"
            required
            defaultValue={t?.when ?? timeNow(new Date(Date.now() + 3600000))}
          />
        </Field>
        <Field title="Lead" full>
          <select name="lead" required={type === "Follow-up"} defaultValue={t?.lead ?? lead ?? ""}>
            <option value="">{type === "Follow-up" ? "Selecione um lead" : "Sem vínculo"}</option>
            {w.leads
              .filter((l) => !l.archived)
              .map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name} · {l.phone}
                </option>
              ))}
          </select>
        </Field>
        <Field title="Observações" full>
          <textarea rows={3} name="notes" defaultValue={t?.notes} />
        </Field>
        <Buttons label="Agendar" />
      </form>
    </Modal>
  )
}
export function TaskList({ tasks, compact, empty }: { tasks: Task[]; compact?: boolean; empty?: string }) {
  const { w, open, save } = useCRM()
  return !tasks.length ? (
    <Empty title={empty || "Nenhum compromisso encontrado"} icon={<CalendarCheck />} />
  ) : (
    <div className="tasks">
      {tasks.map((t) => {
        const l = findLead(w, t.lead)
        return (
          <div key={t.id} className={"task " + (t.done ? "done" : "")}>
            <button
              className="icon"
              title={t.done ? "Reabrir" : "Concluir"}
              onClick={() =>
                save(
                  { type: "toggleTask", id: t.id },
                  t.done ? "Compromisso reaberto" : "Compromisso concluído",
                )
              }
            >
              {t.done ? <RotateCcw /> : <Circle />}
            </button>
            <div className="grow">
              <button className="textButton" onClick={() => open({ kind: "task", id: t.id })}>
                {compact && l ? l.name : t.title}
              </button>
              <small>{compact ? t.title : t.kind + (t.notes ? " · " + t.notes : "")}</small>
            </div>
            {!compact && l && <Person lead={l} />}
            <div>
              <b>{t.when.slice(0, 10) === today() ? "Hoje" : dateBR(t.when)}</b>
              <small>{t.when.slice(11)}</small>
            </div>
            {!compact && (
              <div className="tools">
                <Badge value={t.done ? "Concluído" : t.when < timeNow() ? "Atrasado" : "Pendente"} />
                <button
                  title="Editar compromisso"
                  className="icon"
                  onClick={() => open({ kind: "task", id: t.id })}
                >
                  <Pencil />
                </button>
                <button
                  title="Excluir compromisso"
                  className="icon"
                  onClick={() =>
                    open({
                      kind: "confirm",
                      title: "Excluir compromisso?",
                      body: t.title,
                      action: () => save({ type: "removeTask", id: t.id }),
                    })
                  }
                >
                  <Trash2 />
                </button>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
export function Agenda({ follow = false }: { follow?: boolean }) {
  const { w, open } = useCRM()
  const [tab, set] = useState("Pendentes"),
    [date, setDate] = useState("")
  const list = w.tasks
    .filter(
      (t) =>
        (!follow || t.kind === "Follow-up") &&
        (!date || t.when.startsWith(date)) &&
        (tab === "Todos" || (tab === "Concluídos") === t.done) &&
        (!t.lead || !findLead(w, t.lead)?.archived),
    )
    .sort((a, b) => a.when.localeCompare(b.when))
  return (
    <Page
      title={follow ? "Follow-ups" : "Agenda"}
      subtitle="Horários de Brasília · America/São_Paulo"
      tools={
        <Add onClick={() => open({ kind: "task", task: follow ? "Follow-up" : "Compromisso" })}>
          {follow ? "Novo follow-up" : "Novo compromisso"}
        </Add>
      }
    >
      <Panel>
        <div className="toolbar">
          <div className="segment">
            {["Pendentes", "Concluídos", "Todos"].map((t) => (
              <button key={t} onClick={() => set(t)} className={tab === t ? "chosen" : ""}>
                {t}
              </button>
            ))}
          </div>
          <div className="spacer" />
          <button onClick={() => setDate(today())}>
            <CalendarClock />
            Hoje
          </button>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Dia" />
          {date && (
            <button className="link" onClick={() => setDate("")}>
              Limpar data
            </button>
          )}
        </div>
        <TaskList tasks={list} />
      </Panel>
    </Page>
  )
}
export function Messages({ lead }: { lead: Lead }) {
  const { w, save } = useCRM()
  const [body, set] = useState("")
  const messages = w.messages.filter((m) => m.lead === lead.id)
  const submit = useSubmit(async (d) => {
    if (
      await save(
        { type: "message", lead: lead.id, body, incoming: get(d, "from") === "Cliente" },
        "Mensagem registrada",
      )
    )
      set("")
  })
  return (
    <div className="stack">
      <div className="chatlog">
        {messages.length ? (
          messages.map((m) => (
            <div key={m.id} className={m.incoming ? "bubble" : "bubble mine"}>
              <small>
                {m.incoming ? lead.name : "Você"} · {dateBR(m.at)} {m.at.slice(11)}
              </small>
              <p>{m.body}</p>
            </div>
          ))
        ) : (
          <Empty
            title="Nenhuma mensagem registrada"
            hint="Cole o texto de uma conversa para manter o histórico."
            icon={<MessagesSquare />}
          />
        )}
      </div>
      {!lead.archived && (
        <form className="stack" onSubmit={submit}>
          <textarea
            placeholder="Cole ou digite a mensagem"
            aria-label="Mensagem"
            required
            maxLength={8000}
            rows={3}
            value={body}
            onChange={(e) => set(e.target.value)}
          />
          <div className="tools">
            <select aria-label="Autor" name="from">
              <option>Cliente</option>
              <option>Consultor</option>
            </select>
            <button disabled={!body.trim()} className="primary">
              <Check />
              Registrar mensagem
            </button>
            <small>O registro não envia mensagens.</small>
          </div>
        </form>
      )}
    </div>
  )
}
export function Conversations() {
  const { w, open } = useCRM()
  const [q, set] = useState(""),
    [id, select] = useState("")
  const leads = w.leads.filter((l) => !l.archived && key(l.name + " " + l.phone).includes(key(q)))
  const lead = leads.find((l) => l.id === id) ?? leads[0]
  return (
    <Page title="Conversas" subtitle="Histórico de mensagens por cliente.">
      <div className="chatLayout">
        <Panel>
          <div className="pad">
            <SearchBox value={q} set={set} placeholder="Buscar contato" />
          </div>
          <div className="contactList">
            {leads.map((l) => (
              <button key={l.id} className={l === lead ? "chosen" : ""} onClick={() => select(l.id)}>
                <MessageCircle />
                {l.name}
              </button>
            ))}
          </div>
        </Panel>
        <Panel>
          {lead ? (
            <div className="pad stack" key={lead.id}>
              <div className="split">
                <Person lead={lead} detail={lead.course} />
                <WhatsApp lead={lead} />
              </div>
              <Messages lead={lead} />
              <Insights lead={lead} />
            </div>
          ) : (
            <Empty
              title="Nenhum contato encontrado"
              action={<Add onClick={() => open({ kind: "lead" })}>Novo lead</Add>}
            />
          )}
        </Panel>
      </div>
    </Page>
  )
}
export function Assistant() {
  const { ask, notify, config, ai } = useCRM()
  const [useModel, setModel] = useState(false)
  const [q, set] = useState("")
  const [busy, setBusy] = useState(false)
  const [log, setLog] = useState<{ q: string; a: string }[]>([])
  const ref = useRef<HTMLDivElement>(null)
  async function send(text: string) {
    if (!text.trim() || busy) return
    setBusy(true)
    try {
      const a = useModel ? await ai({ question: text }) : await ask(text)
      if (typeof a !== "string") return
      setLog([...log, { q: text, a }])
      set("")
      requestAnimationFrame(() => ref.current?.scrollTo({ top: ref.current.scrollHeight }))
    } catch (e) {
      notify((e as Error).message, true)
    } finally {
      setBusy(false)
    }
  }
  return (
    <Page
      title="Assistente IA"
      subtitle="Consultas locais por assunto, com cálculos feitos diretamente pelo CRM."
    >
      <Panel cls="assistant">
        <div className="chatlog" ref={ref}>
          {!log.length ? (
            <Empty
              icon={<Sparkles />}
              title="O que você quer consultar?"
              hint="Veja prioridades, retornos, objeções e comissões. A análise com IA fica na ficha de cada lead."
            />
          ) : (
            log.map(({ q, a }, i) => (
              <div className="stack" key={i}>
                <div className="bubble mine">{q}</div>
                <div className="bubble">{a}</div>
              </div>
            ))
          )}
        </div>
        <div className="tools">
          {[
            "Quais são as oportunidades?",
            "Quanto falta para a próxima comissão?",
            "Quais são os próximos retornos?",
            "Quais clientes têm objeção financeira?",
          ].map((s) => (
            <button disabled={busy} key={s} onClick={() => send(s)}>
              {s}
            </button>
          ))}
        </div>
        {config.ai && (
          <label className="check">
            <input type="checkbox" checked={useModel} onChange={(e) => setModel(e.target.checked)} />
            Enviar o texto da pergunta à OpenAI para interpretar a intenção
          </label>
        )}
        <form
          className="inline"
          onSubmit={(e) => {
            e.preventDefault()
            void send(q)
          }}
        >
          <input
            value={q}
            maxLength={500}
            onChange={(e) => set(e.target.value)}
            placeholder="Pergunte sobre seus dados comerciais…"
            aria-label="Pergunta"
          />
          <button className="primary" disabled={busy || !q.trim()}>
            <Send />
            {busy ? "Consultando…" : "Consultar"}
          </button>
        </form>
      </Panel>
    </Page>
  )
}
export function SettingsPage() {
  const { w, save, theme, flip, logout } = useCRM()
  const submit = useSubmit(async (d) => {
    await save({ type: "profile", name: get(d, "name"), org: get(d, "org") })
  })
  return (
    <Page title="Configurações" subtitle="Personalize seu espaço de trabalho.">
      <div className="pair">
        <Panel title="Perfil">
          <form className="form" onSubmit={submit}>
            <Field title="Nome" full>
              <input name="name" required maxLength={160} defaultValue={w.profile.name} />
            </Field>
            <Field title="Organização" full>
              <input name="org" required maxLength={160} defaultValue={w.profile.org} />
            </Field>
            <button className="primary">Salvar perfil</button>
            <button type="button" onClick={logout}>
              Sair
            </button>
          </form>
        </Panel>
        <Panel title="Preferências">
          <div className="pad stack">
            <div className="split">
              Aparência
              <button onClick={flip}>
                {theme === "dark" ? <Sun /> : <Moon />}Usar tema {theme === "dark" ? "claro" : "escuro"}
              </button>
            </div>
            <div className="split">
              Moeda<b>Real brasileiro</b>
            </div>
            <div className="split">
              Fuso horário<b>São Paulo</b>
            </div>
            <Link to="/integracoes">Ver integrações</Link>
          </div>
        </Panel>
      </div>
    </Page>
  )
}
export function Integrations() {
  const { config, w } = useCRM()
  const entries = [
    {
      name: config.remote ? "Supabase" : "SQLite local",
      icon: Database,
      on: true,
      text: config.remote
        ? "Sessão autenticada. Os registros pertencem à sua conta."
        : "Os dados ficam neste computador. Qualquer pessoa com acesso ao servidor local pode abrir o CRM.",
    },
    {
      name: "OpenAI",
      icon: Sparkles,
      on: config.ai,
      text: "Leitura de prints e análise de conversas sob demanda. Configure OPENAI_API_KEY e OPENAI_MODEL no servidor.",
      extra: "Tokens registrados · " + w.usage.input + " de entrada e " + w.usage.output + " de saída",
    },
    {
      name: "WhatsApp Business",
      icon: MessageCircle,
      on: config.whatsapp,
      text: "Os links de contato funcionam sem integração. O webhook local recebe novas mensagens de texto de leads conhecidos após a configuração na Meta.",
    },
  ]
  return (
    <Page title="Integrações" subtitle="As credenciais são configuradas no servidor pelo arquivo .env.">
      <div className="cards">
        {entries.map(({ name, icon: Icon, on, text, extra }) => (
          <Panel
            key={name}
            title={
              <>
                <Icon />
                {name}
              </>
            }
            tools={<Badge value={on ? "Configurado" : "Sem configuração"} />}
          >
            <div className="pad stack">
              <p>{text}</p>
              {extra && <small>{extra}</small>}
            </div>
          </Panel>
        ))}
      </div>
    </Page>
  )
}
