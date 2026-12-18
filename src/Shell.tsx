import { useEffect, useState, lazy, Suspense } from "react"
import { Routes, Route, NavLink, useLocation, useNavigate, Navigate } from "react-router-dom"
import {
  BookOpen,
  GraduationCap,
  LayoutDashboard,
  Users,
  Columns3,
  Target,
  CalendarDays,
  ShoppingBag,
  Wallet,
  Coins,
  Goal,
  Sparkles,
  MessagesSquare,
  CalendarClock,
  FileUp,
  Plug,
  Settings,
  PanelLeft,
  Search,
  Bell,
  Plus,
  ChevronRight,
  ChevronsUpDown,
  Menu,
  X,
  UserPlus,
  LogOut,
  ArrowUpRight,
  Sun,
  Moon,
} from "lucide-react"
import { key, nextTasks, displayPhone } from "../shared/model"
import { today } from "../shared/dates"
import { Confirm, Modal, SearchBox, useCRM, type Overlay } from "./core"
import { Catalog, Reservations, Invite, Proposal } from "./Education"
import { Dashboard } from "./Dashboard"
import { LeadForm, LeadPanel, Leads, Funnel, Opportunities, Stages, Loss } from "./Leads"
import { Sales, Commissions, Goals, SaleForm, GoalsForm, RuleForm } from "./Commercial"
import {
  Agenda,
  TaskForm,
  TaskList,
  Conversations,
  Assistant,
  SettingsPage,
  Integrations,
} from "./Activity"
const Importer = lazy(() => import("./Importer"))
const pages = [
  {
    group: "Principal",
    items: [
      ["Visão geral", "/", LayoutDashboard],
      ["Leads", "/leads", Users],
      ["Funil de vendas", "/funil", Columns3],
      ["Oportunidades", "/oportunidades", Target],
      ["Agenda", "/agenda", CalendarDays],
    ],
  },
  {
    group: "Comercial",
    items: [
      ["Cursos", "/cursos", BookOpen],
      ["Reservas e matrículas", "/reservas", GraduationCap],
      ["Vendas", "/vendas", ShoppingBag],
      ["Financeiro", "/financeiro", Wallet],
      ["Comissões", "/comissoes", Coins],
      ["Metas", "/metas", Goal],
    ],
  },
  {
    group: "Inteligência",
    items: [
      ["Assistente IA", "/assistente", Sparkles],
      ["Conversas", "/conversas", MessagesSquare],
      ["Follow-ups", "/follow-ups", CalendarClock],
      ["Importação inteligente", "/importar", FileUp],
    ],
  },
  {
    group: "Sistema",
    items: [
      ["Integrações", "/integracoes", Plug],
      ["Configurações", "/configuracoes", Settings],
    ],
  },
] as const
const routes = pages.flatMap((p) =>
  p.items.map(([title, path, icon]) => ({ title, path, icon, group: p.group })),
)
export function Shell({ modal }: { modal: Overlay | null }) {
  const { w, open, theme, flip, logout } = useCRM()
  const [mini, setMini] = useState(localStorage.mini === "true")
  const [mobile, setMobile] = useState(false)
  const [menu, setMenu] = useState(false)
  const { pathname } = useLocation()
  const page = routes.find((r) => r.path === pathname) ?? routes[0]
  const due = nextTasks(w).filter((t) => t.when.slice(0, 10) <= today())
  const nav = useNavigate()
  useEffect(() => {
    setMobile(false)
    setMenu(false)
    window.scrollTo(0, 0)
    document.title = page.title + " · Escala CRM"
  }, [pathname, page])
  useEffect(() => {
    function handle(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        if (!modal) open({ kind: "search" })
      }
      if (e.key === "Escape") {
        setMenu(false)
        setMobile(false)
      }
    }
    window.addEventListener("keydown", handle)
    return () => window.removeEventListener("keydown", handle)
  }, [open, modal])
  const collapse = () => {
    localStorage.mini = String(!mini)
    setMini(!mini)
  }
  const profile = (
    <span className="userIcon">
      {w.profile.name
        .split(" ")
        .slice(0, 2)
        .map((s) => s[0])
        .join("")}
    </span>
  )
  return (
    <div className={"shell " + (mini ? "mini " : "") + (mobile ? "mobile" : "")}>
      {mobile && <button aria-label="Fechar navegação" className="veil" onClick={() => setMobile(false)} />}
      <aside>
        <div className="brand">
          <img src="/escala.svg" alt="" />
          <b>
            Escala <span>CRM</span>
          </b>
          <button className="icon mobileOnly" title="Fechar menu" onClick={() => setMobile(false)}>
            <X />
          </button>
        </div>
        <nav>
          {pages.map(({ group, items }) => (
            <div key={group}>
              <h3>{group}</h3>
              {items.map(([name, path, Icon]) => (
                <NavLink end key={path} to={path} title={name}>
                  <Icon />
                  <span>{name}</span>
                  {path === "/agenda" && due.length > 0 && <small>{due.length}</small>}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <button className="account" title="Menu de conta" onClick={() => setMenu(!menu)}>
          {profile}
          <span>
            <b>{w.profile.name}</b>
            <small>{w.profile.org}</small>
          </span>
          <ChevronsUpDown />
        </button>
      </aside>
      {menu && (
        <>
          <button className="cover" aria-label="Fechar conta" onClick={() => setMenu(false)} />
          <div className="popover">
            <b>{w.profile.name}</b>
            <small>{w.profile.org}</small>
            <button
              onClick={() => {
                setMenu(false)
                nav("/configuracoes")
              }}
            >
              <Settings />
              Configurações
            </button>
            <button onClick={flip}>
              {theme === "dark" ? <Sun /> : <Moon />}Tema {theme === "dark" ? "claro" : "escuro"}
            </button>
            <button onClick={logout}>
              <LogOut />
              Sair
            </button>
          </div>
        </>
      )}
      <div className="workspace">
        <header>
          <button title="Alternar barra lateral" className="icon desktop" onClick={collapse}>
            <PanelLeft />
          </button>
          <button title="Abrir menu" className="icon mobileOnly" onClick={() => setMobile(true)}>
            <Menu />
          </button>
          <i />
          <span className="crumb">{page.group}</span>
          <ChevronRight className="crumb" />
          <strong>{page.title}</strong>
          <div className="spacer" />
          <button className="global" aria-label="Busca global" onClick={() => open({ kind: "search" })}>
            <Search />
            <span>Buscar no Escala</span>
            <kbd>Ctrl K</kbd>
          </button>
          <button className="icon quick" title="Ação rápida" onClick={() => open({ kind: "quick" })}>
            <Plus />
          </button>
          <button className="icon bell" title="Notificações" onClick={() => open({ kind: "notices" })}>
            <Bell />
            {due.length > 0 && <em />}
          </button>
          <button className="icon personal" aria-label="Perfil" onClick={() => setMenu(!menu)}>
            {profile}
          </button>
        </header>
        <main>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/leads" element={<Leads />} />
            <Route path="/funil" element={<Funnel />} />
            <Route path="/oportunidades" element={<Opportunities />} />
            <Route path="/agenda" element={<Agenda />} />
            <Route path="/vendas" element={<Sales />} />
            <Route path="/financeiro" element={<Sales financial />} />
            <Route path="/comissoes" element={<Commissions />} />
            <Route path="/metas" element={<Goals />} />
            <Route path="/conversas" element={<Conversations />} />
            <Route path="/assistente" element={<Assistant />} />
            <Route path="/follow-ups" element={<Agenda follow />} />
            <Route
              path="/importar"
              element={
                <Suspense fallback={<p>Carregando importador…</p>}>
                  <Importer />
                </Suspense>
              }
            />
            <Route path="/integracoes" element={<Integrations />} />
            <Route path="/cursos" element={<Catalog />} />
            <Route path="/reservas" element={<Reservations />} />
            <Route path="/configuracoes" element={<SettingsPage />} />
            <Route path="*" element={<Navigate replace to="/" />} />
          </Routes>
        </main>
      </div>
      {modal && <OverlayContent key={modal.kind + (modal.id ?? "")} modal={modal} />}
    </div>
  )
}
function OverlayContent({ modal: m }: { modal: Overlay }) {
  const { w, open } = useCRM()
  const nav = useNavigate()
  const [query, setQuery] = useState("")
  const close = () => open(null)
  function go(path: string) {
    close()
    nav(path)
  }
  switch (m.kind) {
    case "lead":
      return <LeadForm id={m.id} />
    case "detail":
      return <LeadPanel id={m.id!} />
    case "quote":
      return <Proposal id={m.id!} />
    case "invite":
      return <Invite id={m.id} reservation={m.reservation} />
    case "sale":
      return <SaleForm id={m.id} lead={m.lead} />
    case "task":
      return <TaskForm id={m.id} lead={m.lead} kind={m.task} />
    case "stages":
      return <Stages />
    case "loss":
      return <Loss ids={m.ids!} />
    case "goals":
      return <GoalsForm period={m.period!} />
    case "rule":
      return <RuleForm />
    case "confirm":
      return <Confirm modal={m} />
    case "notices":
      return (
        <Modal title="Notificações" close={close}>
          <TaskList
            tasks={nextTasks(w).filter((t) => t.when.slice(0, 10) <= today())}
            empty="Nenhuma pendência para hoje"
          />
        </Modal>
      )
    case "quick":
      return (
        <Modal title="Ação rápida" close={close}>
          <div className="palette">
            <button onClick={() => open({ kind: "lead" })}>
              <UserPlus />
              Novo lead
            </button>
            <button onClick={() => open({ kind: "sale" })}>
              <ShoppingBag />
              Nova venda
            </button>
            <button onClick={() => open({ kind: "task" })}>
              <CalendarDays />
              Novo compromisso
            </button>
            <button onClick={() => go("/importar")}>
              <FileUp />
              Importar leads
            </button>
            <button onClick={() => open({ kind: "task", task: "Follow-up" })}>
              <CalendarClock />
              Novo follow-up
            </button>
          </div>
        </Modal>
      )
    case "search": {
      const q = key(query)
      const hits = w.leads
        .filter((l) => !l.archived && key([l.name, l.phone, l.course, l.email].join(" ")).includes(q))
        .slice(0, 8)
      const links = routes.filter((r) => key(r.title).includes(q))
      return (
        <Modal title="Busca global" close={close}>
          <div
            className="palette"
            onKeyDown={(e) => {
              if (e.key === "Enter" && e.target instanceof HTMLInputElement) {
                e.preventDefault()
                e.stopPropagation()
                if (hits[0]) open({ kind: "detail", id: hits[0].id })
                else if (links[0]) go(links[0].path)
              }
            }}
          >
            <SearchBox value={query} set={setQuery} placeholder="Nome, telefone, curso ou página" />
            {hits.map((l) => (
              <button key={l.id} onClick={() => open({ kind: "detail", id: l.id })}>
                <Users />
                {l.name}
                <small>{displayPhone(l.phone)}</small>
              </button>
            ))}
            {links.map(({ path, title, icon: Icon }) => (
              <button key={path} onClick={() => go(path)}>
                <Icon />
                {title}
                <ArrowUpRight />
              </button>
            ))}
            {!hits.length && !links.length && <p>Nenhum resultado encontrado.</p>}
          </div>
        </Modal>
      )
    }
  }
}
