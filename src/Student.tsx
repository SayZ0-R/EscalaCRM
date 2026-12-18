import { useEffect, useState } from "react"
import { Field } from "./core"
export function Student() {
  const [busy, setBusy] = useState(false),
    [done, setDone] = useState(false),
    [error, setError] = useState("")
  const [token] = useState(() => location.hash.slice(1))
  const [context, setContext] = useState<{ course: string; org: string }>()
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
        <small>ADMISSÃO &nbsp; / &nbsp; DADOS DO ALUNO</small>
        <h1>{done ? "Cadastro enviado" : "Cadastro reserva"}</h1>
        {done ? (
          <p>O consultor recebeu seus dados para revisão. Aguarde a confirmação da matrícula.</p>
        ) : !/^[a-f0-9]{64}$/.test(token) ? (
          <p>Peça um novo link ao consultor.</p>
        ) : !context ? (
          <p role="status">{problem || "Conferindo o link…"}</p>
        ) : (
          <>
            <div className="notice stack">
              <b>{context.course}</b>
              <span>{context.org}</span>
            </div>
            <p>
              Preencha seus dados para solicitar a matrícula. O envio não gera cobrança nem confirma a vaga.
            </p>
            <small>Teste local · use apenas dados fictícios.</small>
            <form
              className="stack"
              onSubmit={async (e) => {
                e.preventDefault()
                if (busy) return
                const fields = Object.fromEntries(new FormData(e.currentTarget))
                setBusy(true)
                setError("")
                try {
                  const res = await fetch("/api/reserva", {
                    method: "POST",
                    headers: { "Content-Type": "application/json", "X-Escala": "1" },
                    body: JSON.stringify({ token, student: { ...fields, consent: true } }),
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
              {[
                ["name", "Nome completo", "text"],
                ["phone", "Telefone com DDD", "tel"],
                ["email", "E-mail", "email"],
                ["city", "Cidade", "text"],
                ["education", "Escolaridade", "text"],
              ].map(([name, title, type]) => (
                <Field key={name} title={title}>
                  <input required type={type} minLength={2} maxLength={160} name={name} />
                </Field>
              ))}
              <label className="check">
                <input type="checkbox" required />
                Autorizo o uso destes dados pelo consultor para o cadastro reserva e a matrícula.
              </label>
              {error && (
                <p role="alert" className="red">
                  {error}
                </p>
              )}
              <button disabled={busy} className="primary">
                {busy ? "Enviando…" : "Enviar cadastro"}
              </button>
            </form>
          </>
        )}
      </section>
    </main>
  )
}
