import { useState } from "react"
import { Download, Copy, GraduationCap } from "lucide-react"
import { Page, Panel, Modal, Field, Buttons, Empty, useCRM, useSubmit, get } from "./core"
import { findLead, key, canOffer, type Quote, courseLabel } from "../shared/model"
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
          const course = w.courses?.find((c) => key(courseLabel(c)) === key(e.target.value))
          if (course?.price) select?.(course.price)
        }}
      />
      <datalist id="catalog">
        {w.courses?.map((c) => (
          <option key={courseLabel(c)} value={courseLabel(c)}>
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
  const value =
    last?.price || w.courses?.find((c) => key(courseLabel(c)) === key(lead.course))?.price || lead.value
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
export function Invite({ id, reservation }: { id?: string; reservation?: string }) {
  const { w, config, save, open, notify } = useCRM()
  const existing = w.reservations?.find((r) => r.id === reservation)
  const eligible = w.leads
    .filter((l) => canOffer(w, l))
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))
  const [selected, setSelected] = useState(id ?? "")
  const lead = eligible.find((l) => l.id === selected)
  const initial = existing?.course ?? lead?.course ?? ""
  const [course, setCourse] = useState(initial)
  const catalogPrice = (name: string) => w.courses?.find((c) => key(courseLabel(c)) === key(name))?.price
  const formatPrice = (value?: number) => (value ? moneyInput(value) : "")
  const [price, setPrice] = useState(() =>
    formatPrice(existing?.price || lead?.value || catalogPrice(initial)),
  )
  const [link, setLink] = useState("")
  const submit = useSubmit(async (d) => {
    ensure(lead, "Escolha um lead disponível.")
    const value = cents(price)
    ensure(value > 0, "Informe o valor combinado com o aluno.")
    const hex = (a: Uint8Array) => Array.from(a, (x) => x.toString(16).padStart(2, "0")).join("")
    const token = hex(crypto.getRandomValues(new Uint8Array(32)))
    const hash = hex(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token))))
    if (
      await save(
        { type: "invite", lead: selected, course: get(d, "course"), price: value, hash },
        "Reserva gerada",
      )
    )
      setLink(location.origin + "/reserva#" + token)
  })
  return (
    <Modal title="Gerar reserva de matrícula" close={() => open(null)}>
      {config.remote ? (
        <p className="pad">O formulário está disponível apenas no modo local de teste.</p>
      ) : link ? (
        <div className="pad stack">
          <b>
            {lead?.name} · {course} · {brl(cents(price))}
          </b>
          <strong>Link de teste · válido por 72 horas</strong>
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
          <Field title="Lead" full>
            <select
              required
              value={selected}
              onChange={(e) => {
                const next = eligible.find((l) => l.id === e.target.value)
                setSelected(e.target.value)
                setCourse(next?.course ?? "")
                setPrice(formatPrice(next?.value || catalogPrice(next?.course ?? "")))
              }}
            >
              <option value="">Selecione um lead</option>
              {eligible.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name} · {l.phone}
                </option>
              ))}
            </select>
          </Field>
          {!eligible.length && (
            <p className="full">Cadastre um lead disponível para contato antes de gerar a reserva.</p>
          )}
          <Field title="Curso" full>
            <input
              required
              name="course"
              list="reservation-courses"
              maxLength={160}
              placeholder="Buscar curso ou certificadora"
              value={course}
              onChange={(e) => {
                const name = e.target.value
                setCourse(name)
                setPrice(
                  formatPrice(
                    name === lead?.course ? lead.value || catalogPrice(name) : catalogPrice(name),
                  ),
                )
              }}
            />
            <datalist id="reservation-courses">
              {w.courses?.map((c) => (
                <option key={courseLabel(c)} value={courseLabel(c)} />
              ))}
            </datalist>
          </Field>
          <Field title="Preço combinado (R$)" full>
            <input
              required
              inputMode="decimal"
              placeholder="0,00"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
          </Field>
          <p className="full">
            Teste local de uso único. Um novo link invalida os links pendentes deste aluno para o mesmo
            curso. Acompanhe a resposta em Reservas e matrículas.
          </p>
          <Buttons label="Gerar reserva" />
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
      subtitle="Crie uma reserva, acompanhe a resposta do aluno e confira os dados antes da matrícula."
      tools={
        <div className="tools">
          <button onClick={() => location.reload()}>Atualizar</button>
          <button className="primary" onClick={() => open({ kind: "invite" })}>
            <GraduationCap />
            Gerar reserva de matrícula
          </button>
        </div>
      }
    >
      {!rows.length ? (
        <Panel>
          <Empty
            icon={<GraduationCap />}
            title="Nenhuma reserva"
            hint="Escolha um lead, o curso e o preço combinado para começar."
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
          {r.price && (
            <p>
              <b>{brl(r.price)}</b>
            </p>
          )}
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
            {"cpf" in s ? (
              <details>
                <summary>Ver dados da inscrição</summary>
                <dl className="registration-data">
                  {[
                    ["CPF", s.cpf.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, "$1.$2.$3-$4")],
                    ["RG", s.rg],
                    ["Órgão emissor", s.issuer],
                    ["Data de nascimento", dateBR(s.birthDate)],
                    ["Estado civil", s.civilStatus],
                    ["Nome do pai", s.father],
                    ["Nome da mãe", s.mother],
                    ["Cidade e estado de nascimento", s.birthCity + " / " + s.birthState],
                    ["Endereço", s.address],
                    ["CEP", s.zip.replace(/^(\d{5})(\d{3})$/, "$1-$2")],
                    ["Curso escolhido", r.course],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value || "Não informado"}</dd>
                    </div>
                  ))}
                </dl>
              </details>
            ) : (
              <span>
                {s.city} · {s.education}
              </span>
            )}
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
            <button onClick={() => open({ kind: "invite", id: lead.id, reservation: r.id })}>
              Novo link
            </button>
          )}
        </div>
      </div>
    </Panel>
  )
}
