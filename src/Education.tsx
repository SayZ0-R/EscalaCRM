import { useState } from "react"
import { Download, Copy, GraduationCap } from "lucide-react"
import { Page, Panel, Modal, Field, Buttons, Empty, useCRM, useSubmit, get } from "./core"
import { findLead, key, canOffer, type Quote } from "../shared/model"
import { net, brl, ensure, cents, moneyInput } from "../shared/finance"
import { dateBR } from "../shared/dates"
import { proposalPNG } from "./proposal"
export { Catalog } from "./Catalog"

export function CourseField({ initial, select }: { initial: string; select?: (price: number) => void }) {
  const { w } = useCRM()
  return (
    <Field title="Curso" full>
      <input
        name="course"
        defaultValue={initial}
        required
        maxLength={160}
        list="catalog"
        placeholder="Escolha ou digite o curso"
        onChange={(e) => {
          const course = w.courses?.find((c) => key(c.name) === key(e.target.value))
          if (course?.price) select?.(course.price)
        }}
      />
      <datalist id="catalog">
        {w.courses?.map((c) => (
          <option key={c.name} value={c.name}>
            {c.price ? brl(c.price) : ""}
          </option>
        ))}
      </datalist>
    </Field>
  )
}

export function Proposal({ id }: { id: string }) {
  const { w, save, open } = useCRM()
  const lead = findLead(w, id)!
  const last = w.quotes?.find(
    (q) => q.lead === id && q.course === lead.course && net(q.price, q.discount, q.percent) === lead.value,
  )
  const value = last?.price || w.courses?.find((c) => key(c.name) === key(lead.course))?.price || lead.value
  const [price, setPrice] = useState(value ? moneyInput(value) : "")
  const [image, setImage] = useState("")
  const [discount, setDiscount] = useState(last ? moneyInput(last.discount) : "")
  const [percent, setPercent] = useState(last?.percent ?? true)
  const [negotiated, setNegotiated] = useState<string | null>(null)
  let total = 0
  try {
    total = negotiated === null ? net(cents(price), cents(discount), percent) : cents(negotiated)
  } catch {
    total = 0
  }
  const submit = useSubmit(async (d) => {
    ensure(total <= cents(price), "O preço negociado não pode superar o original.")
    const data: Quote = {
      course: get(d, "course"),
      price: cents(price),
      discount: negotiated === null ? cents(discount) : cents(price) - total,
      parts: Number(get(d, "parts")),
      percent: negotiated === null && percent,
    }
    ensure(total >= data.parts, "Confira os valores e o número de parcelas.")
    await document.fonts.ready
    const png = proposalPNG(data, lead.name, w.profile.org, w.profile.name)
    if (await save({ type: "quote", lead: id, data }, "Proposta salva na ficha")) setImage(png)
  })
  return (
    <Modal title="Proposta comercial" close={() => open(null)}>
      {image ? (
        <div className="pad stack">
          <img className="proposal-preview" src={image} alt="Proposta comercial do aluno" />
          <div className="tools">
            <a className="button primary" download="Proposta-comercial.png" href={image}>
              <Download />
              Baixar imagem
            </a>
            <button onClick={() => open({ kind: "invite", id })}>Gerar cadastro reserva</button>
            <button onClick={() => open({ kind: "sale", lead: id })}>Registrar venda</button>
          </div>
        </div>
      ) : (
        <form className="form" onSubmit={submit}>
          <div className="full">
            <b>{lead.name}</b>
            <p>
              {w.profile.org} · {w.profile.name}
            </p>
          </div>
          <CourseField initial={lead.course} select={(p) => setPrice(moneyInput(p))} />
          <Field title="Preço original (R$)">
            <input required inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} />
          </Field>
          <Field title="Desconto">
            <div className="inline">
              <input
                aria-label="Desconto da proposta"
                inputMode="decimal"
                value={negotiated === null ? discount : ""}
                placeholder={negotiated === null ? "0" : "Automático"}
                onChange={(e) => {
                  setNegotiated(null)
                  setDiscount(e.target.value)
                }}
              />
              <select
                aria-label="Unidade de desconto"
                value={percent ? "%" : "R$"}
                onChange={(e) => setPercent(e.target.value === "%")}
              >
                <option>%</option>
                <option>R$</option>
              </select>
            </div>
          </Field>
          <Field title="Parcelas">
            <input name="parts" type="number" min={1} max={120} required defaultValue={last?.parts ?? 1} />
          </Field>
          <Field title="Valor negociado (R$)">
            <input
              aria-label="Valor negociado (R$)"
              inputMode="decimal"
              value={negotiated ?? moneyInput(total)}
              onChange={(e) => setNegotiated(e.target.value)}
            />
          </Field>
          <small className="full">
            {negotiated === null
              ? "Edite o valor negociado para calcular o desconto automaticamente."
              : "Desconto calculado pela diferença entre os preços. Edite o desconto para voltar ao cálculo por taxa."}
          </small>
          <small className="full">
            Ao gerar, o curso e o valor da proposta serão atualizados na ficha. A venda continua separada.
          </small>
          <Buttons label="Gerar imagem" />
        </form>
      )}
    </Modal>
  )
}
export function Invite({ id }: { id: string }) {
  const { w, config, save, open, notify } = useCRM()
  const [link, setLink] = useState("")
  const submit = useSubmit(async (d) => {
    const hex = (a: Uint8Array) => Array.from(a, (x) => x.toString(16).padStart(2, "0")).join("")
    const token = hex(crypto.getRandomValues(new Uint8Array(32)))
    const hash = hex(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token))))
    if (await save({ type: "invite", lead: id, course: get(d, "course"), hash }, "Link de teste criado"))
      setLink(location.origin + "/reserva#" + token)
  })
  return (
    <Modal title="Cadastro reserva" close={() => open(null)}>
      {config.remote ? (
        <p className="pad">O formulário está disponível apenas no modo local de teste.</p>
      ) : link ? (
        <div className="pad stack">
          <b>Link de teste · válido por 72 horas</b>
          <p>Abre somente neste computador. Use dados fictícios. Copie antes de fechar.</p>
          <input aria-label="Link de teste" readOnly value={link} onFocus={(e) => e.target.select()} />
          <div className="tools">
            <button
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(link)
                  notify("Link copiado")
                } catch {
                  notify("Selecione e copie o link.", true)
                }
              }}
            >
              <Copy />
              Copiar link
            </button>
            <a className="button primary" href={link} target="_blank" rel="noreferrer">
              Testar formulário
            </a>
          </div>
        </div>
      ) : (
        <form className="form" onSubmit={submit}>
          <b className="full">{findLead(w, id)?.name}</b>
          <CourseField initial={findLead(w, id)?.course ?? ""} />
          <p className="full">
            Teste local de uso único. Um novo link invalida os links pendentes deste aluno para o mesmo
            curso. Acompanhe a resposta em Reservas e matrículas.
          </p>
          <Buttons label="Gerar link de teste" />
        </form>
      )}
    </Modal>
  )
}

export function Reservations() {
  const { w, open } = useCRM()
  const rows = w.reservations ?? []
  return (
    <Page
      title="Reservas e matrículas"
      subtitle="Abra uma ficha de lead para gerar um cadastro reserva. As respostas aparecem aqui."
      tools={<button onClick={() => location.reload()}>Atualizar</button>}
    >
      {!rows.length ? (
        <Panel>
          <Empty
            icon={<GraduationCap />}
            title="Nenhuma reserva"
            hint="Na ficha, escolha Gerar cadastro reserva."
          />
        </Panel>
      ) : (
        <div className="stack">
          {rows.map((r) => (
            <ReservationCard key={r.id} id={r.id} />
          ))}
        </div>
      )}
      <button onClick={() => open({ kind: "search" })}>Buscar aluno</button>
    </Page>
  )
}
function ReservationCard({ id }: { id: string }) {
  const { w, open, save } = useCRM()
  const r = w.reservations!.find((x) => x.id === id)!
  const lead = findLead(w, r.lead)!
  const s = r.student
  const status = r.enrolled
    ? "Matrícula registrada"
    : r.revoked
      ? "Cancelada"
      : s
        ? "Cadastro recebido"
        : Date.now() > r.expires
          ? "Expirada"
          : "Aguardando aluno"
  return (
    <Panel title={r.course} tools={<small>{status}</small>}>
      <div className="pad stack">
        <div>
          <small>Ficha vinculada · {dateBR(r.created)}</small>
          <p>
            {lead.name} · {lead.phone}
          </p>
        </div>
        {s && (
          <div className="notice stack">
            <b>{s.name}</b>
            <span>
              {s.phone} · {s.email}
            </span>
            <span>
              {s.city} · {s.education}
            </span>
            {(s.phone !== lead.phone || key(s.name) !== key(lead.name)) && (
              <strong className="red">
                Os dados diferem da ficha. Confira a identidade antes de continuar.
              </strong>
            )}
          </div>
        )}
        <div className="tools">
          <button onClick={() => open({ kind: "detail", id: lead.id })}>Ver ficha</button>
          {s && !r.revoked && !r.enrolled && !lead.archived && (
            <button
              className="primary"
              onClick={() =>
                open({
                  kind: "confirm",
                  title: "Criar matrícula?",
                  body:
                    s.name +
                    " · " +
                    r.course +
                    ". Confira a identidade e o curso. A matrícula ficará registrada apenas no CRM, sem gerar venda ou cobrança.",
                  action: () => save({ type: "enroll", id }, "Matrícula registrada"),
                })
              }
            >
              Criar matrícula
            </button>
          )}
          {!r.revoked && !r.enrolled && (
            <button
              onClick={() =>
                open({
                  kind: "confirm",
                  title: "Cancelar reserva?",
                  body: "O link deixará de aceitar respostas.",
                  action: () => save({ type: "revoke", id }),
                })
              }
            >
              Cancelar reserva
            </button>
          )}
          {!s && !r.revoked && canOffer(w, lead) && (
            <button onClick={() => open({ kind: "invite", id: lead.id })}>Novo link</button>
          )}
        </div>
      </div>
    </Panel>
  )
}
