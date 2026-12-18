import { z } from "zod"
import { today } from "./dates.js"
import { amount, month, rule, saleForm, initialRule, type Sale, type Rule } from "./finance.js"
export const stageNames = [
  "Novo lead",
  "Primeiro contato",
  "Em qualificação",
  "Interessado",
  "Proposta apresentada",
  "Em negociação",
  "Aguardando pagamento",
  "Venda concluída",
  "Venda perdida",
]
export const stages = stageNames.map((name, i) => ({
  name,
  id: ["new", "first", "qualifying", "interest", "proposal", "negotiation", "waiting", "won", "lost"][i],
}))
export const temperatures = ["Sem informações", "Quente", "Morno", "Frio", "Sem interesse"] as const
export function phone(raw: string) {
  if (!/^[+()\s\d.-]+$/.test(raw)) return ""
  let digits = raw.replace(/\D/g, "")
  if (digits.startsWith("55") && digits.length >= 12) digits = digits.slice(2)
  if (digits.startsWith("0")) digits = digits.slice(1)
  return /^[1-9]{2}(9\d{8}|[2-5]\d{7})$/.test(digits) ? "+55" + digits : ""
}
export function displayPhone(v: string) {
  return v.replace(/^\+55(\d\d)(\d{4,5})(\d{4})$/, "($1) $2-$3")
}
export function key(v: string) {
  return v
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
}
const limited = z.string().trim().max(160)
const optional = limited.default("")
const text = z.string().trim().max(8000).default("")
const contact = limited.transform(phone).refine(Boolean, "Telefone inválido. Informe o DDD e o número.")
export const leadForm = z.object({
  name: limited.min(2, "Informe o nome do lead."),
  phone: contact,
  whatsapp: z.union([z.literal(""), contact]).default(""),
  email: z.union([z.literal(""), z.email().max(160)]).default(""),
  city: optional,
  uf: z.string().max(2).default(""),
  course: optional,
  category: optional,
  source: optional,
  education: optional,
  experience: optional,
  area: optional,
  company: optional,
  value: amount.default(0),
  stage: limited.default("new"),
  temperature: z.enum(temperatures).default("Sem informações"),
  objection: optional,
  notes: text,
  tags: optional,
  owner: optional,
  score: z.int().min(0).max(100).nullable().default(null),
})
export type LeadData = z.output<typeof leadForm>
export type Lead = LeadData & { id: string; created: string; archived: boolean; revision: number }
export const agendaForm = z.object({
  lead: limited.default(""),
  title: limited.min(1),
  when: z.iso.datetime({ local: true, precision: -1 }).refine((d) => d.length === 16),
  kind: z.enum(["Follow-up", "Compromisso"]),
  notes: text,
})
export type Task = z.output<typeof agendaForm> & { id: string; done: boolean }
export const goalForm = z.object({ period: month, revenue: amount, annual: amount, commission: amount })
export const analysisSchema = z.object({
  summary: z.string(),
  score: z.number().int().min(0).max(100).nullable(),
  temperature: z.enum(temperatures),
  intention: z.string(),
  objections: z.array(z.string()),
  positive: z.array(z.string()),
  negative: z.array(z.string()),
  product: z.string(),
  budget: z.string(),
  returnDate: z.string(),
  action: z.string(),
  suggestion: z.string(),
  evidence: z.array(z.string()),
  confidence: z.enum(["Baixa", "Média", "Alta"]),
})
export type Analysis = z.infer<typeof analysisSchema>
export type Message = { id: string; lead: string; body: string; incoming: boolean; at: string }
export type Batch = {
  id: string
  at: string
  file: string
  ids: string[]
  undone?: number
  duplicates: number
  invalid: number
  review: number
  detected: number
}
export const courseForm = z.object({
  name: limited.min(2),
  price: amount.optional(),
  certifier: limited.optional(),
  track: z.enum(["Técnico", "Sequencial"]).optional(),
  hours: z.int().min(1).max(99999).optional(),
})
export function courseLabel(c: Pick<z.output<typeof courseForm>, "name" | "certifier" | "track">) {
  return [c.name, c.track, c.certifier].filter(Boolean).join(" · ")
}
export const states = [
  "AC",
  "AL",
  "AP",
  "AM",
  "BA",
  "CE",
  "DF",
  "ES",
  "GO",
  "MA",
  "MT",
  "MS",
  "MG",
  "PA",
  "PB",
  "PR",
  "PE",
  "PI",
  "RJ",
  "RN",
  "RS",
  "RO",
  "RR",
  "SC",
  "SP",
  "SE",
  "TO",
] as const
export const civilStatuses = [
  "Solteiro(a)",
  "Casado(a)",
  "União estável",
  "Separado(a)",
  "Divorciado(a)",
  "Viúvo(a)",
  "Outro",
] as const
const previousStudentForm = z.object({
  name: limited.min(2),
  phone: contact,
  email: z.email().max(160),
  city: limited.min(2),
  education: limited.min(2),
  consent: z.literal(true),
})
export const studentForm = previousStudentForm
  .omit({ city: true, education: true })
  .extend({
    cpf: z
      .string()
      .trim()
      .regex(/^(?:\d{11}|\d{3}\.\d{3}\.\d{3}-\d{2})$/, "Informe os 11 dígitos do CPF.")
      .transform((v) => v.replace(/\D/g, "")),
    rg: limited.min(2, "Informe o RG."),
    issuer: limited.min(2, "Informe o órgão emissor."),
    birthDate: z.iso.date().refine((d) => d <= today(), "A data de nascimento não pode ser futura."),
    civilStatus: z.enum(civilStatuses),
    father: optional,
    mother: optional,
    birthCity: limited.min(2, "Informe a cidade de nascimento."),
    birthState: z.enum(states),
    address: z.string().trim().min(3, "Informe o endereço completo.").max(300),
    zip: z
      .string()
      .trim()
      .regex(/^\d{5}-?\d{3}$/, "Informe os 8 dígitos do CEP.")
      .transform((v) => v.replace("-", "")),
  })
  .strict()
export const quoteForm = z.object({
  course: limited.min(1),
  price: amount.min(1),
  discount: amount,
  percent: z.boolean(),
  parts: z.int().min(1).max(120),
})
export type Quote = z.output<typeof quoteForm>
export type Reservation = {
  id: string
  lead: string
  course: string
  price?: number
  hash: string
  expires: number
  created: string
  revoked?: boolean
  student?: z.output<typeof studentForm> | z.output<typeof previousStudentForm>
  submitted?: string
  enrolled?: string
}
export type Workspace = {
  courses?: z.output<typeof courseForm>[]
  reservations?: Reservation[]
  quotes?: (Quote & { lead: string; at: string })[]
  version: number
  profile: { name: string; org: string }
  leads: Lead[]
  sales: Sale[]
  tasks: Task[]
  stages: typeof stages
  goals: z.output<typeof goalForm>[]
  rules: Rule[]
  payouts: Record<string, number>
  imports: Batch[]
  events: { lead: string; at: string; text: string; sale?: string; before?: Sale; after?: Sale }[]
  messages: Message[]
  analyses: Record<string, { hash: string; result: Analysis }>
  usage: { input: number; output: number }
  documents: { id: string; lead: string; name: string; content: string }[]
}
export function empty(): Workspace {
  return {
    version: 0,
    profile: { name: "Consultor", org: "Meu espaço" },
    leads: [],
    sales: [],
    tasks: [],
    stages: structuredClone(stages),
    goals: [],
    rules: [structuredClone(initialRule)],
    payouts: {},
    imports: [],
    events: [],
    messages: [],
    analyses: {},
    usage: { input: 0, output: 0 },
    documents: [],
  }
}
const id = z.uuid()
const ids = z.array(id).min(1).max(2000)
export const command = z.discriminatedUnion("type", [
  z.object({ type: z.literal("catalog"), rows: z.array(courseForm).min(1).max(250) }),
  z.object({ type: z.literal("quote"), lead: id, data: quoteForm }),
  z.object({
    type: z.literal("invite"),
    lead: id,
    course: limited.min(1),
    price: amount.min(1).optional(),
    hash: z.string().regex(/^[a-f0-9]{64}$/),
  }),
  z.object({ type: z.literal("revoke"), id }),
  z.object({ type: z.literal("enroll"), id }),
  z.object({
    type: z.literal("lead"),
    id: id.optional(),
    data: leadForm,
    acceptEmail: z.boolean().default(false),
  }),
  z.object({ type: z.literal("archive"), ids, archived: z.boolean() }),
  z.object({ type: z.literal("delete"), id }),
  z.object({ type: z.literal("move"), ids, stage: limited, reason: optional }),
  z.object({
    type: z.literal("sale"),
    id: id.optional(),
    data: saleForm,
    additional: z.boolean().default(false),
  }),
  z.object({ type: z.literal("task"), id: id.optional(), data: agendaForm }),
  z.object({ type: z.literal("toggleTask"), id }),
  z.object({ type: z.literal("removeTask"), id }),
  z.object({
    type: z.literal("message"),
    lead: id,
    body: text.removeDefault().min(1),
    incoming: z.boolean(),
  }),
  z.object({
    type: z.literal("document"),
    lead: id,
    name: limited,
    content: z
      .string()
      .max(3000000)
      .regex(/^data:(application\/pdf|image\/(png|jpeg|webp));base64,[a-zA-Z0-9+/]+=*$/),
  }),
  z.object({ type: z.literal("removeDocument"), id }),
  z.object({ type: z.literal("goals"), data: goalForm }),
  z.object({ type: z.literal("payout"), period: month, value: amount }),
  z.object({ type: z.literal("rule"), data: rule }),
  z.object({
    type: z.literal("stages"),
    data: z
      .array(z.object({ id: z.string().regex(/^[\w-]{1,50}$/), name: limited.min(1) }))
      .min(3)
      .max(24),
  }),
  z.object({ type: z.literal("profile"), name: limited.min(1), org: limited.min(1) }),
  z.object({
    type: z.literal("import"),
    file: limited,
    rows: z.array(leadForm).min(1).max(2000),
    detected: z.int().min(1),
    duplicates: z.int().min(0),
    invalid: z.int().min(0),
    review: z.int().min(0),
    acceptEmail: z.boolean().default(false),
  }),
  z.object({ type: z.literal("undo"), id }),
])
export type Command = z.input<typeof command>
export function findLead(w: Workspace, id: string) {
  return w.leads.find((l) => l.id === id)
}
export function nextTasks(w: Workspace) {
  return w.tasks
    .filter((t) => !t.done && (!t.lead || !findLead(w, t.lead)?.archived))
    .sort((a, b) => a.when.localeCompare(b.when))
}
export function potential(w: Workspace) {
  return w.leads.filter((l) => !l.archived && !["won", "lost"].includes(l.stage))
}
export function canOffer(w: Workspace, l: Lead) {
  return (
    !l.archived &&
    l.temperature !== "Sem interesse" &&
    !w.messages.some(
      (m) =>
        m.lead === l.id &&
        m.incoming &&
        /nao (?:me (?:contate|contacte|chame|ligue|mande|envie|procure)|quero (?:mais )?(?:contato|receber mensagens))|pare de (?:me )?(?:mandar|enviar|ligar|chamar)|remova meu (?:numero|contato)/.test(
          key(m.body),
        ),
    )
  )
}
export function priorities(w: Workspace) {
  const tasks = nextTasks(w)
  return potential(w)
    .filter((l) => canOffer(w, l))
    .map((lead) => {
      const next = tasks.find((t) => t.lead === lead.id)
      const reason =
        lead.stage === "waiting"
          ? "Aguardando pagamento"
          : next
            ? "Retorno agendado"
            : /pre[cç]o|caro|dinheiro|financeir|valor/i.test(lead.objection)
              ? "Objeção financeira"
              : lead.temperature === "Quente" || lead.stage === "negotiation"
                ? "Pronto para fechamento"
                : lead.objection
                  ? "Precisa de esclarecimento"
                  : lead.temperature === "Frio"
                    ? "Possível recuperação"
                    : "Valor potencial"
      return {
        lead,
        reason,
        next,
        rank:
          (lead.stage === "waiting" ? 300 : next ? 200 : lead.temperature === "Quente" ? 100 : 0) +
          (lead.score ?? 0),
      }
    })
    .sort((a, b) => b.rank - a.rank || b.lead.value - a.lead.value)
}
