import { catalogImage } from "./catalogImage"
import { useState, useEffect } from "react"
import { BookOpen, ImagePlus, Send, Pencil } from "lucide-react"
import { Page, Panel, Field, useCRM, Empty } from "./core"
import { brl, cents, moneyInput } from "../shared/finance"
import { key, courseLabel } from "../shared/model"

import { courseList, type CourseDraft as Draft } from "./courseList"
export function Catalog() {
  const { w, save, busy, notify } = useCRM()
  const [message, setMessage] = useState("")
  const [log, setLog] = useState<string[]>([])
  const [rows, setRows] = useState<Draft[]>([])
  const [uncertain, setUncertain] = useState<Draft[]>([])
  const [reading, setReading] = useState(false)
  const [progress, setProgress] = useState("")
  const [filter, setFilter] = useState("")
  const [photo, setPhoto] = useState("")
  const courses = w.courses ?? []
  const visible = courses.filter((c) => key(courseLabel(c)).includes(key(filter)))
  const labels = rows.map((row) => key(courseLabel(row)))
  const duplicates = new Set(labels.filter((l, i) => labels.indexOf(l) !== i))
  function edit(index: number, patch: Partial<Draft>) {
    setRows((prev) => prev.map((item, i) => (index === i ? { ...item, ...patch } : item)))
  }
  useEffect(
    () => () => {
      if (photo) URL.revokeObjectURL(photo)
    },
    [photo],
  )
  function review(result: ReturnType<typeof courseList>, source: string) {
    const { rows: list, uncertain: others, ignored } = result
    if (!list.length && !others.length) {
      notify("Nenhum curso identificado. Use o formato Curso seguido de dois pontos e o nome.", true)
      return
    }
    if (list.length + others.length + rows.length + uncertain.length > 250) {
      notify("Revise até 250 cursos por vez.", true)
      return
    }
    setLog((prev) => [
      ...prev,
      source +
        " · " +
        list.length +
        " cursos · " +
        others.length +
        " a verificar · " +
        ignored +
        " linhas ignoradas",
    ])
    setUncertain((prev) => [...prev, ...others])
    setRows((prev) => [...prev, ...list])
    setMessage("")
  }
  async function picture(file?: File) {
    if (!file || reading) return
    setReading(true)
    try {
      setProgress("Lendo a imagem…")
      const result = await catalogImage(file, setProgress)
      setPhoto(URL.createObjectURL(file))
      review(result, file.name)
    } catch {
      notify("Falha na leitura. Confira a imagem ou cole a lista como texto.", true)
    } finally {
      setReading(false)
    }
  }
  async function commit() {
    try {
      const data = rows.map((row) => ({
        name: row.name,
        track: row.track,
        certifier: row.certifier?.trim() || undefined,
        hours: row.hours,
        price: row.price.trim() ? cents(row.price) : undefined,
      }))
      if (await save({ type: "catalog", rows: data }, "Catálogo atualizado")) {
        setRows([])
        setPhoto("")
        setLog((prev) => [...prev, "Atualização confirmada · " + data.length + " cursos"])
      }
    } catch (error) {
      notify((error as Error).message, true)
    }
  }
  return (
    <Page
      title="Cursos"
      subtitle="Atualize o catálogo com uma lista, print ou foto. A leitura da imagem acontece neste computador."
    >
      <div
        className="edu-grid"
        onPaste={(e) => {
          const file = e.clipboardData.files[0]
          if (e.clipboardData.getData("text/plain").includes("\t")) return
          if (file) {
            e.preventDefault()
            void picture(file)
          }
        }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          void picture(e.dataTransfer.files[0])
        }}
      >
        <Panel title="Assistente de catálogo">
          <div className="pad stack">
            <div className="notice">
              Cole um print ou uma tabela com os títulos Curso, Certificadora e Valor. Em listas, use
              “Enfermagem R$ 900,00” ou “Curso: Enfermagem” quando não houver preço.
            </div>
            {log.slice(-4).map((v, i) => (
              <div key={i} className="catalog-msg">
                {v}
              </div>
            ))}
            {photo && <img src={photo} alt="Imagem para conferir" className="catalog-image" />}
            {reading && <p role="status">{progress}</p>}
            {uncertain.length > 0 && (
              <details open>
                <summary>Fora do catálogo · {uncertain.length} a verificar</summary>
                <p>Estas linhas só entram na revisão se você escolher incluir.</p>
                {uncertain.map((item, i) => (
                  <div className="split" key={i}>
                    <span>
                      {item.name} {item.price}
                    </span>
                    <button
                      onClick={() => {
                        setRows((prev) => [...prev, item])
                        setUncertain((prev) => prev.filter((_, j) => j !== i))
                      }}
                    >
                      Incluir como curso
                    </button>
                  </div>
                ))}
                <button onClick={() => setUncertain([])}>Descartar sugestões</button>
              </details>
            )}
            {rows.length > 0 && (
              <>
                <p>Confira {rows.length} ofertas. O preço em branco preserva o anterior.</p>
                {rows.some((r) => r.track) && (
                  <div className="notice">
                    <b>
                      {rows.filter((r) => r.track === "Técnico").length} técnicos ·{" "}
                      {rows.filter((r) => r.track === "Sequencial").length} sequenciais
                    </b>
                    <p>
                      Confira a certificadora, o tipo e a carga horária. A coluna sem título foi atribuída à
                      SEI.
                    </p>
                  </div>
                )}
                {duplicates.size > 0 && <p role="alert">Revise as ofertas repetidas antes de confirmar.</p>}
                <div className="catalog-review">
                  {rows.map((row, i) => (
                    <div className="catalog-row" key={i}>
                      <input
                        aria-label={"Curso " + (i + 1)}
                        value={row.name}
                        onChange={(e) =>
                          setRows(rows.map((r, j) => (i === j ? { ...r, name: e.target.value } : r)))
                        }
                      />
                      <input
                        aria-label={"Preço " + (i + 1)}
                        placeholder="R$"
                        inputMode="decimal"
                        value={row.price}
                        onChange={(e) =>
                          setRows(rows.map((r, j) => (i === j ? { ...r, price: e.target.value } : r)))
                        }
                      />
                      <button
                        aria-label={"Remover linha " + (i + 1)}
                        onClick={() => setRows(rows.filter((_, j) => i !== j))}
                      >
                        ×
                      </button>
                      {(row.track || row.certifier) && (
                        <div className="catalog-meta">
                          <select
                            aria-label={"Tipo " + (i + 1)}
                            value={row.track ?? ""}
                            onChange={(e) => edit(i, { track: e.target.value as Draft["track"] })}
                          >
                            <option value="Técnico">Técnico</option>
                            <option value="Sequencial">Sequencial</option>
                          </select>
                          <input
                            aria-label={"Certificadora " + (i + 1)}
                            placeholder="Certificadora"
                            value={row.certifier ?? ""}
                            onChange={(e) => edit(i, { certifier: e.target.value })}
                          />
                          <label>
                            <input
                              aria-label={"Horas " + (i + 1)}
                              type="number"
                              min={1}
                              max={99999}
                              placeholder="Horas"
                              value={row.hours ?? ""}
                              onChange={(e) =>
                                edit(i, { hours: e.target.value ? Number(e.target.value) : undefined })
                              }
                            />{" "}
                            h
                          </label>
                        </div>
                      )}
                      {duplicates.has(labels[i]) && <small className="red">Oferta repetida</small>}
                    </div>
                  ))}
                </div>
                <button
                  disabled={
                    busy || reading || !!duplicates.size || rows.some((r) => r.name.trim().length < 2)
                  }
                  className="primary"
                  onClick={commit}
                >
                  Confirmar atualização
                </button>
              </>
            )}
            <Field title="Mensagem">
              <textarea
                rows={3}
                placeholder="Digite ou cole seus cursos…"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </Field>
            <div className="tools">
              <label className="button">
                <ImagePlus />
                Enviar print ou foto
                <input
                  type="file"
                  disabled={reading}
                  accept="image/png,image/jpeg,image/webp"
                  hidden
                  onChange={(e) => {
                    void picture(e.target.files?.[0])
                    e.target.value = ""
                  }}
                />
              </label>
              <button
                disabled={reading || !message.trim()}
                onClick={() => review(courseList(message), "Lista colada")}
              >
                <Send />
                Enviar lista
              </button>
            </div>
          </div>
        </Panel>
        <Panel title={"Catálogo · " + courses.length}>
          <div className="pad stack">
            <input
              type="search"
              placeholder="Buscar curso"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
            {!visible.length && (
              <Empty
                icon={<BookOpen />}
                title="Nenhum curso encontrado"
                hint="Revise a lista no assistente para cadastrar cursos."
              />
            )}
            {visible.map((c) => (
              <div key={courseLabel(c)} className="split">
                <div>
                  <b>{c.name}</b>
                  <p>{[c.track, c.certifier, c.hours && c.hours + " h"].filter(Boolean).join(" · ")}</p>
                  <p>{c.price ? brl(c.price) : "Preço sob consulta"}</p>
                </div>
                <button
                  aria-label={"Atualizar preço de " + c.name}
                  onClick={() => {
                    setRows([...rows, { ...c, price: c.price ? moneyInput(c.price) : "" }])
                    window.scrollTo(0, 0)
                  }}
                >
                  <Pencil />
                </button>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </Page>
  )
}
