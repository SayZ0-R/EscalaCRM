import { useEffect, useState } from "react"
import { Field } from "./core"
import { brl } from "../shared/finance"
import { civilStatuses, states, studentForm } from "../shared/model"
import { today } from "../shared/dates"
export function Student() {
  const [busy, setBusy] = useState(false),
    [done, setDone] = useState(false),
    [error, setError] = useState("")
  const [token] = useState(() => location.hash.slice(1))
  const preview = token === "previa"
  const [context, setContext] = useState<{ course: string; org: string; price?: number } | undefined>(
    preview
      ? { course: "Administração · Técnico · CTÉCNICA", org: "Prévia sem gravação", price: 90000 }
      : undefined,
  )
  const [problem, setProblem] = useState("")
  useEffect(() => {
    if (!/^[a-f0-9]{64}$/.test(token)) return
    const abort = new AbortController()
    fetch("/api/reserva", {
      method: "POST",
      signal: abort.signal,
      headers: { "Content-Type": "application/json", "X-Escala": "1" },
      body: JSON.stringify({ token }),
    })
      .then(async (res) => {
        const result = await res.json()
        if (res.ok) setContext(result)
        else setProblem(result.error || "Link indisponível.")
      })
      .catch(() => {
        if (!abort.signal.aborted) setProblem("Conexão indisponível. Recarregue a página.")
      })
    return () => abort.abort()
  }, [token])
  return (
    <main className="student">
      <section className="panel stack pad">
        <small>RESERVA DE MATRÍCULA</small>
        <h1>{done ? "Cadastro enviado" : "Formulário de inscrição 🎓"}</h1>
        {done ? (
          <p>O consultor recebeu seus dados para revisão. Aguarde a confirmação da matrícula.</p>
        ) : !preview && !/^[a-f0-9]{64}$/.test(token) ? (
          <p>Peça um novo link ao consultor.</p>
        ) : !context ? (
          <p role="status">{problem || "Conferindo o link…"}</p>
        ) : (
          <>
            <div className="notice stack">
              <span>Curso escolhido</span>
              <b>{context.course}</b>
              <span>{context.org}</span>
              {context.price && <strong>Valor do curso · {brl(context.price)}</strong>}
            </div>
            <p>
              Preencha seus dados para solicitar a matrícula. O envio não gera cobrança nem confirma a vaga.
            </p>
            <small>
              Teste local · use apenas dados fictícios. {preview && "Curso e preço ilustrativos."}
            </small>
            <form
              className="stack"
              autoComplete="off"
              onSubmit={async (e) => {
                e.preventDefault()
                if (busy || preview) return
                const fields = Object.fromEntries(new FormData(e.currentTarget))
                const result = studentForm.safeParse({ ...fields, consent: true })
                if (!result.success) {
                  const issue = result.error.issues[0]
                  const input = e.currentTarget.elements.namedItem(String(issue.path[0]))
                  if (input instanceof HTMLElement) input.focus()
                  setError(/[çãáéíóêú]/.test(issue.message) ? issue.message : "Confira o campo indicado.")
                  return
                }
                setBusy(true)
                setError("")
                try {
                  const res = await fetch("/api/reserva", {
                    method: "POST",
                    headers: { "Content-Type": "application/json", "X-Escala": "1" },
                    body: JSON.stringify({ token, student: result.data }),
                  })
                  if (!res.ok) {
                    setError((await res.json()).error || "Confira seus dados.")
                    return
                  }
                  history.replaceState(null, "", "/reserva")
                  setDone(true)
                } catch {
                  setError("Falha de conexão. Tente novamente.")
                } finally {
                  setBusy(false)
                }
              }}
            >
              <fieldset className="registration">
                <legend>Identificação</legend>
                <Field title="Nome completo" full>
                  <input required name="name" minLength={2} maxLength={160} />
                </Field>
                <Field title="CPF">
                  <input
                    required
                    name="cpf"
                    inputMode="numeric"
                    placeholder="000.000.000-00"
                    maxLength={14}
                  />
                </Field>
                <Field title="RG">
                  <input required name="rg" minLength={2} maxLength={160} />
                </Field>
                <Field title="Órgão emissor">
                  <input required name="issuer" minLength={2} maxLength={160} placeholder="Ex. SSP/SP" />
                </Field>
                <Field title="Data de nascimento">
                  <input required name="birthDate" type="date" max={today()} />
                </Field>
                <Field title="Estado civil" full>
                  <select name="civilStatus" required defaultValue="">
                    <option value="">Selecione</option>
                    {civilStatuses.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </Field>
              </fieldset>
              <fieldset className="registration">
                <legend>Filiação e naturalidade</legend>
                <Field title="Nome do pai (opcional)" full>
                  <input name="father" maxLength={160} />
                </Field>
                <Field title="Nome da mãe (opcional)" full>
                  <input name="mother" maxLength={160} />
                </Field>
                <Field title="Cidade de nascimento">
                  <input required name="birthCity" minLength={2} maxLength={160} />
                </Field>
                <Field title="Estado de nascimento">
                  <select required name="birthState" defaultValue="">
                    <option value="">UF</option>
                    {states.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </Field>
              </fieldset>
              <fieldset className="registration">
                <legend>Contato e endereço</legend>
                <Field title="E-mail" full>
                  <input type="email" name="email" required maxLength={160} />
                </Field>
                <Field title="Número de telefone">
                  <input name="phone" required type="tel" maxLength={25} placeholder="(00) 00000-0000" />
                </Field>
                <Field title="CEP">
                  <input name="zip" required inputMode="numeric" placeholder="00000-000" maxLength={9} />
                </Field>
                <Field title="Endereço" full>
                  <textarea
                    required
                    name="address"
                    rows={2}
                    minLength={3}
                    maxLength={300}
                    placeholder="Rua, número, complemento, bairro, cidade e UF"
                  />
                </Field>
              </fieldset>
              <label className="check">
                <input type="checkbox" required />
                Autorizo o uso destes dados pelo consultor para o cadastro reserva e a matrícula.
              </label>
              {error && (
                <p role="alert" className="red">
                  {error}
                </p>
              )}
              <button disabled={busy || preview} className="primary">
                {preview ? "Prévia · envio desativado" : busy ? "Enviando…" : "Enviar cadastro"}
              </button>
            </form>
          </>
        )}
      </section>
    </main>
  )
}
