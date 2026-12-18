import { createRoot } from "react-dom/client"
import { useEffect, useState } from "react"
import { BrowserRouter } from "react-router-dom"
import { QueryClient, QueryClientProvider, useQuery, useQueryClient } from "@tanstack/react-query"
import type { SupabaseClient } from "@supabase/supabase-js"
import { AlertCircle, CheckCircle2 } from "lucide-react"
import { AppContext, Field, get, type Config, type Overlay, type Context } from "./core"
import type { Workspace } from "../shared/model"
import { Student } from "./Student"
import { Shell } from "./Shell"
import "@fontsource-variable/inter"
import "./style.css"
const client = new QueryClient({ defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: true } } })
let auth: SupabaseClient | undefined
class ConflictError extends Error {}
async function api<T>(route: string, data?: unknown): Promise<T> {
  const token = (await auth?.auth.getSession())?.data.session?.access_token
  const result = await fetch("/api/" + route, {
    method: data ? "POST" : "GET",
    headers: {
      "X-Escala": "1",
      ...(data ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    body: data ? JSON.stringify(data) : undefined,
  })
  const json = await result.json()
  if (!result.ok) {
    if (result.status === 409) {
      await client.invalidateQueries({ queryKey: ["workspace"] })
      throw new ConflictError(json.error)
    }
    if (result.status === 401) await auth?.auth.signOut({ scope: "local" })
    throw Error(json.error)
  }
  return json
}
function Loading({ error }: { error?: Error | null }) {
  return error ? (
    <div className="center">
      <h2>Não foi possível carregar o CRM</h2>
      <p>Verifique se o servidor está ativo e tente novamente.</p>
      <button onClick={() => location.reload()}>Tentar novamente</button>
    </div>
  ) : (
    <div className="skeleton" aria-label="Carregando">
      <i />
      <i />
      <i />
      <i />
    </div>
  )
}
function Start() {
  const settings = useQuery({
    queryKey: ["config"],
    queryFn: () => api<Config>("config"),
    staleTime: Infinity,
  })
  const [user, setUser] = useState("")
  const [error, setError] = useState("")
  useEffect(() => {
    if (!settings.data) return
    const config = settings.data
    if (!config.remote) {
      setUser(sessionStorage.locked ? "out" : "local")
      return
    }
    let cleanup = () => {}
    import("@supabase/supabase-js")
      .then(({ createClient }) => {
        auth = createClient(config.url, config.key)
        const sub = auth.auth.onAuthStateChange((_event, session) => {
          setUser(session?.user.id || "out")
        })
        cleanup = () => sub.data.subscription.unsubscribe()
      })
      .catch(() => setError("Falha na configuração de acesso."))
    return () => cleanup()
  }, [settings.data])
  if (!user || !settings.data) return <Loading error={settings.error ?? (error ? Error(error) : null)} />
  if (user === "out")
    return (
      <div className="center">
        <form
          className="panel form login"
          onSubmit={async (e) => {
            e.preventDefault()
            const d = new FormData(e.currentTarget)
            if (auth) {
              const { error } = await auth.auth.signInWithPassword({
                email: get(d, "email"),
                password: String(d.get("password")),
              })
              if (error) setError("Verifique o e-mail e a senha.")
            } else {
              sessionStorage.removeItem("locked")
              setUser("local")
            }
          }}
        >
          <h1 className="full">Escala CRM</h1>
          {auth && (
            <>
              <Field title="E-mail" full>
                <input type="email" name="email" required />
              </Field>
              <Field title="Senha" full>
                <input type="password" name="password" required />
              </Field>
            </>
          )}
          {error && <p className="red full">{error}</p>}
          <button className="primary full">{auth ? "Entrar" : "Abrir espaço local"}</button>
        </form>
      </div>
    )
  return (
    <Root
      key={user}
      config={settings.data}
      user={user}
      logout={async () => {
        if (auth) await auth.auth.signOut({ scope: "local" })
        else sessionStorage.locked = "1"
        setUser("out")
        client.removeQueries({ queryKey: ["workspace"] })
      }}
    />
  )
}
function Root({ config, user, logout }: { config: Config; user: string; logout: () => void }) {
  const cache = useQueryClient()
  const qk = ["workspace", user]
  const [modal, open] = useState<Overlay | null>(null)
  const editing = !!modal && !["detail", "search", "notices", "quick"].includes(modal.kind)
  const state = useQuery({
    queryKey: qk,
    queryFn: () => api<Workspace>("workspace"),
    refetchOnWindowFocus: !editing,
    refetchOnReconnect: !editing,
    refetchInterval: !editing && (config.whatsapp || location.pathname === "/reservas") ? 15000 : false,
  })
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState<{ message: string; bad?: boolean }>()
  const [theme, setTheme] = useState(localStorage.theme ?? "dark")
  useEffect(() => {
    document.documentElement.dataset.theme = localStorage.theme = theme
  }, [theme])
  useEffect(() => {
    if (toast) {
      const id = setTimeout(() => setToast(undefined), 4400)
      return () => clearTimeout(id)
    }
  }, [toast])
  const w = state.data
  if (!w) return <Loading error={state.error} />
  const notify: Context["notify"] = (message, bad = false) => setToast({ message, bad })
  const save: Context["save"] = async (command, message = "Alterações salvas") => {
    if (busy) return false
    setBusy(true)
    try {
      const next = await api<Workspace>("commands", { version: w.version, command })
      await cache.cancelQueries({ queryKey: qk })
      cache.setQueryData(qk, next)
      notify(message)
      return true
    } catch (e) {
      if (e instanceof ConflictError) open(null)
      notify((e as Error).message, true)
      return false
    } finally {
      setBusy(false)
    }
  }
  const ai: Context["ai"] = async (data) => {
    if (busy) return
    setBusy(true)
    try {
      const res = await api<{ workspace: Workspace; result: unknown }>("ai", {
        version: w.version,
        ...data,
      })
      cache.setQueryData(qk, res.workspace)
      return res.result
    } catch (e) {
      notify((e as Error).message, true)
    } finally {
      setBusy(false)
    }
  }
  const ask: Context["ask"] = async (question) =>
    (await api<{ answer: string }>("assistant", { question })).answer
  return (
    <AppContext.Provider
      value={{
        w,
        config,
        busy,
        open,
        save,
        notify,
        theme,
        flip: () => setTheme(theme === "dark" ? "light" : "dark"),
        logout,
        ai,
        ask,
      }}
    >
      <Shell modal={modal} />
      {toast && (
        <div role="status" className={"toast " + (toast.bad ? "error" : "")}>
          {toast.bad ? <AlertCircle /> : <CheckCircle2 />}
          {toast.message}
        </div>
      )}
    </AppContext.Provider>
  )
}
createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={client}>
    <BrowserRouter>{location.pathname === "/reserva" ? <Student /> : <Start />}</BrowserRouter>
  </QueryClientProvider>,
)
