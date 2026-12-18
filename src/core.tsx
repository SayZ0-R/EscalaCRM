import { createContext, useContext, useState, type ReactNode, type FormEvent } from "react"
import * as Dialog from "@radix-ui/react-dialog"
import { ChevronDown, LoaderCircle, X, Check, Inbox, CalendarDays, Plus, Search } from "lucide-react"
import { periods, range, today } from "../shared/dates"
import type { Command, Workspace, Lead } from "../shared/model"
export type Overlay = {
  kind:
    | "lead"
    | "detail"
    | "sale"
    | "quote"
    | "invite"
    | "task"
    | "search"
    | "notices"
    | "stages"
    | "rule"
    | "goals"
    | "quick"
    | "confirm"
    | "loss"
  id?: string
  lead?: string
  reservation?: string
  task?: string
  period?: string
  ids?: string[]
  title?: string
  body?: string
  action?: () => Promise<boolean>
}
export type Config = { remote: boolean; url: string; key: string; ai: boolean; whatsapp: boolean }
export type Context = {
  w: Workspace
  config: Config
  busy: boolean
  open: (o: Overlay | null) => void
  save: (c: Command, message?: string) => Promise<boolean>
  ask: (q: string) => Promise<string>
  ai: (data: { lead?: string; image?: string; question?: string }) => Promise<unknown>
  notify: (message: string, bad?: boolean) => void
  theme: string
  flip: () => void
  logout: () => void
}
export const AppContext = createContext<Context | null>(null)
export function useCRM() {
  const value = useContext(AppContext)
  if (!value) throw Error("Contexto ausente")
  return value
}
export function Modal({
  title,
  children,
  close,
  drawer = false,
  wide = false,
}: {
  title: string
  children: ReactNode
  close: () => void
  drawer?: boolean
  wide?: boolean
}) {
  return (
    <Dialog.Root
      open
      onOpenChange={(v) => {
        if (!v) close()
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="shade" />
        <Dialog.Content
          onOpenAutoFocus={(event) => {
            const search = (event.target as HTMLElement).querySelector<HTMLInputElement>(
              '.palette input[type="search"]',
            )
            if (search) {
              event.preventDefault()
              search.focus()
            }
          }}
          aria-describedby={undefined}
          className={"dialog " + (drawer ? "drawer" : wide ? "wide" : "")}
        >
          <div className="modalHead">
            <Dialog.Title>{title}</Dialog.Title>
            <Dialog.Close asChild>
              <button type="button" className="icon" title="Fechar">
                <X />
              </button>
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
export function Field({
  title,
  children,
  full = false,
}: {
  title: string
  children: ReactNode
  full?: boolean
}) {
  return (
    <label className={"field " + (full ? "full" : "")}>
      <span>{title}</span>
      {children}
    </label>
  )
}
export function Buttons({ label = "Salvar", back }: { label?: string; back?: () => void }) {
  const { open, busy } = useCRM()
  return (
    <div className="actions full">
      <button type="button" onClick={() => (back ? back() : open(null))}>
        Cancelar
      </button>
      <button disabled={busy} className="primary">
        {busy ? <LoaderCircle className="spin" /> : <Check />}
        {label}
      </button>
    </div>
  )
}
export function Page({
  title,
  subtitle,
  tools,
  children,
}: {
  title: string
  subtitle?: ReactNode
  tools?: ReactNode
  children: ReactNode
}) {
  return (
    <>
      <div className="pageHead">
        <div>
          <h1>{title}</h1>
          {subtitle && <p>{subtitle}</p>}
        </div>
        <div className="tools">{tools}</div>
      </div>
      {children}
    </>
  )
}
export function Panel({
  title,
  tools,
  children,
  cls = "",
}: {
  title?: ReactNode
  tools?: ReactNode
  children: ReactNode
  cls?: string
}) {
  return (
    <section className={"panel " + cls}>
      {(title || tools) && (
        <div className="panelHead">
          <h2>{title}</h2>
          {tools}
        </div>
      )}
      {children}
    </section>
  )
}
export function Empty({
  title,
  hint,
  action,
  icon = <Inbox />,
}: {
  title: string
  hint?: string
  action?: ReactNode
  icon?: ReactNode
}) {
  return (
    <div className="empty">
      <span className="emptyIcon">{icon}</span>
      <strong>{title}</strong>
      {hint && <p>{hint}</p>}
      {action}
    </div>
  )
}
export function Avatar({ name }: { name: string }) {
  const names = name.trim().split(/\s+/)
  return (
    <span className={"avatar tone" + (name.charCodeAt(0) % 5)}>
      {(names[0]?.[0] ?? "") + (names.length > 1 ? (names.at(-1)?.[0] ?? "") : "")}
    </span>
  )
}
export function Person({ lead, detail }: { lead?: Lead; detail?: string }) {
  const { open } = useCRM()
  return lead ? (
    <button className="person" onClick={() => open({ kind: "detail", id: lead.id })}>
      <Avatar name={lead.name} />
      <span>
        <b>{lead.name}</b>
        {detail && <small>{detail}</small>}
      </span>
    </button>
  ) : (
    <>Sem vínculo</>
  )
}
export function Badge({ value }: { value: string }) {
  const style = ["Confirmada", "Venda concluída", "Concluído", "Ativo"].includes(value)
    ? "green"
    : ["Quente", "Cancelada", "Atrasado", "Venda perdida"].includes(value)
      ? "red"
      : ["Morno", "Pendente", "Aguardando pagamento", "Parcialmente paga"].includes(value)
        ? "amber"
        : value === "Estornada" || value.startsWith("Sem")
          ? "gray"
          : "blue"
  return <span className={"badge " + style}>{value}</span>
}
export function usePeriod() {
  const [period, setPeriod] = useState(periods[0])
  const [custom, setCustom] = useState([today().slice(0, 7) + "-01", today()])
  const [start, end] = range(period, custom)
  const selector = (
    <>
      <label className="selector">
        <CalendarDays />
        <select aria-label="Período" value={period} onChange={(e) => setPeriod(e.target.value)}>
          {periods.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
        <span>{period}</span>
        <ChevronDown />
      </label>
      {period === "Personalizado" && (
        <>
          <input
            type="date"
            aria-label="Início"
            value={start}
            max={end}
            onChange={(e) => {
              if (e.target.value) setCustom([e.target.value, e.target.value > end ? e.target.value : end])
            }}
          />
          <input
            type="date"
            aria-label="Fim"
            value={end}
            min={start}
            onChange={(e) => {
              if (e.target.value)
                setCustom([e.target.value < start ? e.target.value : start, e.target.value])
            }}
          />
        </>
      )}
    </>
  )
  return { selector, start, end, period }
}
export function useMonth() {
  const [month, set] = useState(today().slice(0, 7))
  return {
    month,
    selector: (
      <input
        aria-label="Mês"
        type="month"
        value={month}
        onChange={(e) => {
          if (e.target.value) set(e.target.value)
        }}
      />
    ),
  }
}
export function useSubmit(run: (data: FormData) => Promise<void>) {
  const { notify } = useCRM()
  return async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    try {
      await run(new FormData(e.currentTarget))
    } catch (error) {
      notify(error instanceof Error ? error.message : "Confira os campos.", true)
    }
  }
}
export function Add({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button className="primary" onClick={onClick}>
      <Plus />
      {children}
    </button>
  )
}
export function SearchBox({
  value,
  set,
  placeholder,
}: {
  value: string
  set: (v: string) => void
  placeholder: string
}) {
  return (
    <label className="search">
      <Search />
      <input
        type="search"
        placeholder={placeholder}
        aria-label={placeholder}
        value={value}
        onChange={(e) => set(e.target.value)}
      />
    </label>
  )
}
export function Confirm({ modal }: { modal: Overlay }) {
  const { open, busy } = useCRM()
  return (
    <Modal title={modal.title ?? "Confirmar"} close={() => open(null)}>
      <p className="pad">{modal.body}</p>
      <div className="actions">
        <button onClick={() => open(null)}>Voltar</button>
        <button
          className="primary"
          disabled={busy}
          onClick={async () => {
            if (await modal.action?.()) open(null)
          }}
        >
          Confirmar
        </button>
      </div>
    </Modal>
  )
}
export const get = (data: FormData, name: string) => String(data.get(name) ?? "").trim()
export function fileURL(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error("Não foi possível ler o arquivo."))
    reader.onload = () => resolve(String(reader.result))
    reader.readAsDataURL(file)
  })
}
