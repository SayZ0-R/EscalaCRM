import { randomUUID } from "node:crypto"
import { brl, calculateSale, net, closed, ensure, monthly } from "../shared/finance.js"
import {
  canOffer,
  courseLabel,
  command,
  findLead,
  key,
  type Workspace,
  type LeadData,
  type Command,
} from "../shared/model.js"
import { timeNow, today } from "../shared/dates.js"

export function apply(w: Workspace, raw: Command) {
  const c = command.parse(raw)
  const at = timeNow()
  const event = (lead: string, text: string) => w.events.unshift({ at, lead, text })
  function get(id: string) {
    const lead = findLead(w, id)
    ensure(lead, "Lead não encontrado.")
    return lead
  }
  function active(id: string) {
    const lead = get(id)
    ensure(!lead.archived, "Restaure o lead antes de continuar.")
    return lead
  }
  const stage = (id: string) => {
    const s = w.stages.find((s) => s.id === id)
    ensure(s, "Etapa inexistente.")
    return s
  }
  const hasLinks = (id: string) =>
    [
      ...(w.reservations ?? []),
      ...(w.quotes ?? []),
      ...w.sales,
      ...w.tasks,
      ...w.messages,
      ...w.documents,
    ].some((v) => v.lead === id) || !!w.analyses[id]
  function change(id: string, destination: string, reason: string) {
    const l = active(id)
    if (l.stage === destination) return
    ensure(destination !== "won", "Confirme a venda no formulário financeiro.")
    ensure(l.stage !== "won", "Altere a venda vinculada antes de mudar a etapa.")
    ensure(
      destination !== "lost" || !w.sales.some((s) => s.lead === id && !closed(s)),
      "Encerre a venda pendente antes de marcar a perda.",
    )
    event(id, "Etapa alterada para " + stage(destination).name + (reason ? " · " + reason : ""))
    l.stage = destination
    l.revision++
  }
  const phones = new Set(w.leads.flatMap((l) => [l.phone, l.whatsapp]).filter(Boolean))
  const emails = new Set(w.leads.map((l) => key(l.email)).filter(Boolean))
  function validate(data: LeadData, acceptEmail: boolean, id?: string) {
    for (const p of new Set([data.phone, data.whatsapp].filter(Boolean))) {
      const duplicate = id
        ? w.leads.some((l) => l.id !== id && [l.phone, l.whatsapp].includes(p))
        : phones.has(p)
      ensure(!duplicate, "Telefone já cadastrado. Verifique também os arquivados.")
      phones.add(p)
    }
    if (data.email) {
      const email = key(data.email)
      ensure(
        acceptEmail ||
          !(id ? w.leads.some((l) => l.id !== id && key(l.email) === email) : emails.has(email)),
        "E-mail já cadastrado. Revise e confirme a duplicidade.",
      )
      emails.add(email)
    }
    stage(data.stage)
  }
  function create(data: LeadData, acceptEmail: boolean) {
    validate(data, acceptEmail)
    ensure(data.stage !== "won", "Registre a venda após cadastrar o lead.")
    const id = randomUUID()
    w.leads.unshift({ ...data, id, created: at, archived: false, revision: 0 })
    event(id, "Lead cadastrado")
    return id
  }
  switch (c.type) {
    case "catalog": {
      const table = new Map((w.courses ?? []).map((row) => [key(courseLabel(row)), row]))
      ensure(
        new Set(c.rows.map((row) => key(courseLabel(row)))).size === c.rows.length,
        "Há cursos repetidos na revisão.",
      )
      for (const row of c.rows) {
        const k = key(courseLabel(row))
        const old = table.get(k)
        table.set(k, { ...old, ...row, price: row.price ?? old?.price })
      }
      w.courses = [...table.values()]
      break
    }
    case "quote": {
      const l = active(c.lead)
      ensure(canOffer(w, l), "Contato comercial restrito.")
      const total = net(c.data.price, c.data.discount, c.data.percent)
      ensure(total >= c.data.parts, "Revise as parcelas.")
      ;(w.quotes ??= []).unshift({ ...c.data, lead: l.id, at })
      l.course = c.data.course
      l.value = total
      l.revision++
      event(l.id, "Proposta de " + l.course + " · " + brl(total))
      break
    }
    case "invite": {
      const l = active(c.lead)
      ensure(canOffer(w, l), "Contato comercial restrito.")
      const rows = (w.reservations ??= [])
      ensure(
        !rows.some((r) => r.enrolled && r.lead === l.id && key(r.course) === key(c.course)),
        "Este lead já está matriculado no curso.",
      )
      ensure(!rows.some((r) => r.hash === c.hash), "Link já registrado.")
      for (const r of rows)
        if (r.lead === l.id && key(r.course) === key(c.course) && !r.student) r.revoked = true
      rows.unshift({
        id: randomUUID(),
        lead: l.id,
        course: c.course,
        price: c.price,
        hash: c.hash,
        created: at,
        expires: Date.now() + 72 * 3600000,
      })
      l.revision++
      event(l.id, "Cadastro reserva solicitado · " + c.course)
      break
    }
    case "revoke":
    case "enroll": {
      const r = w.reservations?.find((item) => item.id === c.id)
      ensure(r && !r.revoked && !r.enrolled, "Reserva indisponível.")
      if (c.type === "revoke") {
        r.revoked = true
        event(r.lead, "Reserva cancelada · " + r.course)
        break
      }
      const l = active(r.lead)
      ensure(r.student, "Aguarde o cadastro do aluno.")
      ensure(
        !w.reservations?.some(
          (other) => other.enrolled && other.lead === r.lead && key(other.course) === key(r.course),
        ),
        "Já há uma matrícula neste curso.",
      )
      r.enrolled = at
      l.revision++
      event(r.lead, "Matrícula registrada no CRM · " + r.course + " · " + r.student.name)
      break
    }
    case "profile":
      w.profile = { name: c.name, org: c.org }
      break
    case "lead": {
      if (!c.id) {
        create(c.data, c.acceptEmail)
        break
      }
      const l = active(c.id)
      validate(c.data, c.acceptEmail, l.id)
      change(l.id, c.data.stage, "")
      Object.assign(l, c.data)
      l.revision++
      event(l.id, "Cadastro atualizado")
      break
    }
    case "archive":
      for (const id of c.ids) {
        const l = get(id)
        l.archived = c.archived
        l.revision++
        event(id, c.archived ? "Lead arquivado" : "Lead restaurado")
      }
      break
    case "delete": {
      const l = get(c.id)
      ensure(l.archived && !hasLinks(l.id), "Só é possível excluir um lead arquivado sem vínculos.")
      w.leads = w.leads.filter((x) => x.id !== l.id)
      w.events = w.events.filter((e) => e.lead !== l.id)
      break
    }
    case "move":
      for (const id of c.ids) change(id, c.stage, c.reason)
      break
    case "stages": {
      const ids = new Set(c.data.map((s) => s.id))
      ensure(
        ids.size === c.data.length && new Set(c.data.map((s) => key(s.name))).size === ids.size,
        "Há etapas repetidas.",
      )
      ensure(
        ["new", "won", "lost", "waiting"].every((id) => ids.has(id)),
        "Preserve as etapas de cadastro, pagamento, conclusão e perda.",
      )
      ensure(
        w.leads.every((l) => ids.has(l.stage)),
        "Transfira os leads, inclusive os arquivados, antes de excluir uma etapa.",
      )
      w.stages = c.data
      break
    }
    case "sale": {
      const previous = w.sales.find((s) => s.id === c.id)
      ensure(!c.id || previous, "Venda não encontrada.")
      ensure(!previous || !closed(previous), "Venda encerrada. Crie uma nova venda.")
      ensure(!previous || previous.lead === c.data.lead, "O cliente da venda não pode ser alterado.")
      ensure(c.data.received === undefined, "A instituição é responsável pelos recebimentos.")
      ensure(
        c.data.status !== "Parcialmente paga" || previous?.status === "Parcialmente paga",
        "Registre a situação da venda, sem lançar recebimentos.",
      )
      const sale = calculateSale(
        {
          ...c.data,
          received:
            !previous?.institutionManaged && previous?.status === c.data.status
              ? previous.received
              : undefined,
        },
        c.id ?? randomUUID(),
      )
      const l = previous ? get(sale.lead) : active(sale.lead)
      ensure(sale.date <= today(), "A data da venda não pode estar no futuro.")
      ensure(previous || !closed(sale), "Registre a venda antes de encerrá-la.")
      ensure(
        previous || c.additional || !w.sales.some((s) => s.lead === l.id && !closed(s)),
        "Já há uma venda vinculada. Confira e confirme a venda adicional.",
      )
      w.sales = [sale, ...w.sales.filter((s) => s.id !== sale.id)]
      const activeSales = w.sales.filter((s) => s.lead === l.id && !closed(s))
      l.stage = activeSales.some((s) => s.status !== "Confirmada")
        ? "waiting"
        : activeSales.length
          ? "won"
          : w.stages.some((s) => s.id === "negotiation")
            ? "negotiation"
            : "new"
      l.revision++
      w.events.unshift({
        lead: l.id,
        at,
        sale: sale.id,
        text:
          (previous ? "Venda atualizada" : "Venda registrada") +
          " · " +
          sale.status +
          " · " +
          brl(sale.total),
        before: previous,
        after: sale,
      })
      break
    }
    case "task": {
      const old = w.tasks.find((t) => t.id === c.id)
      ensure(!c.id || old, "Compromisso não encontrado.")
      ensure(c.data.kind !== "Follow-up" || c.data.lead, "Selecione um lead para o follow-up.")
      if (c.data.lead) {
        const l = active(c.data.lead)
        if (c.data.kind === "Follow-up") ensure(canOffer(w, l), "Contato comercial restrito.")
        l.revision++
        event(c.data.lead, c.data.kind + " agendado · " + c.data.title)
      }
      w.tasks = [
        { ...c.data, id: c.id ?? randomUUID(), done: old?.done ?? false },
        ...w.tasks.filter((t) => t.id !== c.id),
      ]
      break
    }
    case "toggleTask":
    case "removeTask": {
      const task = w.tasks.find((t) => t.id === c.id)
      ensure(task, "Compromisso não encontrado.")
      if (c.type === "removeTask") w.tasks = w.tasks.filter((t) => t !== task)
      else task.done = !task.done
      if (task.lead)
        event(
          task.lead,
          task.title +
            (c.type === "removeTask" ? " · removido" : task.done ? " · concluído" : " · reaberto"),
        )
      break
    }
    case "message": {
      active(c.lead).revision++
      w.messages.push({ id: randomUUID(), at, lead: c.lead, incoming: c.incoming, body: c.body })
      event(c.lead, "Mensagem registrada")
      break
    }
    case "document": {
      active(c.lead).revision++
      w.documents.push({ lead: c.lead, id: randomUUID(), content: c.content, name: c.name })
      event(c.lead, "Documento anexado · " + c.name)
      break
    }
    case "removeDocument": {
      const doc = w.documents.find((d) => d.id === c.id)
      ensure(doc, "Documento não encontrado.")
      w.documents = w.documents.filter((d) => d.id !== c.id)
      event(doc.lead, "Documento removido · " + doc.name)
      break
    }
    case "goals": {
      const year = c.data.period.slice(0, 4)
      for (const goal of w.goals) if (goal.period.startsWith(year)) goal.annual = c.data.annual
      w.goals = [c.data, ...w.goals.filter((g) => g.period !== c.data.period)]
      break
    }
    case "rule": {
      ensure(c.data.since > today().slice(0, 7), "As novas faixas só podem vigorar nos próximos meses.")
      ensure(!w.rules.some((r) => r.since === c.data.since), "Já há uma regra nesse mês.")
      w.rules.push(c.data)
      w.rules.sort((a, b) => a.since.localeCompare(b.since))
      break
    }
    case "payout": {
      ensure(
        c.value <= monthly(w.sales, w.rules, c.period).earned,
        "O valor informado excede a comissão apurada.",
      )
      w.payouts[c.period] = c.value
      break
    }
    case "import": {
      const ids = c.rows.map((data) => create(data, c.acceptEmail))
      w.imports.unshift({
        id: randomUUID(),
        file: c.file,
        ids,
        at,
        detected: c.detected,
        duplicates: c.duplicates,
        invalid: c.invalid,
        review: c.review,
      })
      break
    }
    case "undo": {
      const batch = w.imports.find((i) => i.id === c.id)
      ensure(batch && batch.undone === undefined, "Lote já desfeito ou inexistente.")
      const ids = new Set(batch.ids)
      const remove = new Set(
        w.leads.filter((l) => ids.has(l.id) && l.revision === 0 && !hasLinks(l.id)).map((l) => l.id),
      )
      w.leads = w.leads.filter((l) => !remove.has(l.id))
      w.events = w.events.filter((e) => !remove.has(e.lead))
      batch.undone = remove.size
      break
    }
  }
}
