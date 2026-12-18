import { useState, useEffect } from "react"
import { BookOpen, ImagePlus, Send, Pencil } from "lucide-react"
import { Page, Panel, Field, useCRM, Empty } from "./core"
import { brl, cents, moneyInput, ensure } from "../shared/finance"
import { key } from "../shared/model"

type Draft = { name: string; price: string }
function split(text: string): Draft[] {
  return text
    .split(/\r?\n/)
    .filter((x) => x.trim())
    .map((line) => {
      const match = line.trim().match(/^(.*?)\s*(?:[;|\t]|R\$|\s+)\s*(?:R\$\s*)?([\d.]+(?:,\d{1,2})?)$/)
      return match ? { name: match[1].trim(), price: match[2] } : { name: line.trim(), price: "" }
    })
}
async function read(file: File) {
  ensure(
    /^image\/(png|jpeg|webp)$/.test(file.type) && file.size <= 8000000,
    "Escolha uma imagem PNG, JPEG ou WebP de até 8 MB.",
  )
  const bitmap = await createImageBitmap(file)
  const canvas = document.createElement("canvas")
  const scale = Math.min(1, 2400 / Math.max(bitmap.width, bitmap.height))
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const ctx = canvas.getContext("2d")!
  ctx.fillStyle = "white"
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  const { createWorker, OEM } = await import("tesseract.js")
  const base = location.origin + "/api/ocr/"
  const worker = await createWorker("por", OEM.LSTM_ONLY, {
    workerPath: base + "worker.min.js",
    corePath: base + "tesseract-core-lstm.wasm.js",
    langPath: base.slice(0, -1),
    cacheMethod: "none",
    errorHandler: () => {},
  })
  try {
    return (await worker.recognize(canvas)).data.text
  } finally {
    await worker.terminate()
  }
}

export function Catalog() {
  const { w, save, busy, notify } = useCRM()
  const [message, setMessage] = useState("")
  const [log, setLog] = useState<string[]>([])
  const [rows, setRows] = useState<Draft[]>([])
  const [reading, setReading] = useState(false)
  const [filter, setFilter] = useState("")
  const [photo, setPhoto] = useState("")
  const courses = w.courses ?? []
  const visible = courses.filter((c) => key(c.name).includes(key(filter)))
  useEffect(
    () => () => {
      if (photo) URL.revokeObjectURL(photo)
    },
    [photo],
  )
  function review(text: string, source: string) {
    const list = split(text)
    if (!list.length) {
      notify("Não consegui ler cursos. Digite os nomes ou tente outra foto.", true)
      return
    }
    if (list.length + rows.length > 250) {
      notify("Revise até 250 cursos por vez.", true)
      return
    }
    setLog((prev) => [...prev, source])
    setRows((prev) => [...prev, ...list])
    setMessage("")
  }
  async function picture(file?: File) {
    if (!file || reading) return
    setReading(true)
    try {
      const text = await read(file)
      setPhoto(URL.createObjectURL(file))
      review(text, file.name)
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
              Envie uma lista com um curso por linha. Exemplo: Enfermagem R$ 900,00. Também pode colar uma
              imagem com Ctrl+V aqui.
            </div>
            {log.slice(-4).map((v, i) => (
              <div key={i} className="catalog-msg">
                {v}
              </div>
            ))}
            {photo && <img src={photo} alt="Imagem para conferir" className="catalog-image" />}
            {reading && <p role="status">Lendo a imagem…</p>}
            {rows.length > 0 && (
              <>
                <p>
                  Confira {rows.length} linha(s). Nomes iguais atualizam o preço. Preço em branco preserva o
                  anterior. Remova títulos e corrija erros de leitura.
                </p>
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
                  </div>
                ))}
                <button disabled={busy || reading} className="primary" onClick={commit}>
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
              <button disabled={reading || !message.trim()} onClick={() => review(message, message)}>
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
              <div key={c.name} className="split">
                <div>
                  <b>{c.name}</b>
                  <p>{c.price ? brl(c.price) : "Preço sob consulta"}</p>
                </div>
                <button
                  aria-label={"Atualizar preço de " + c.name}
                  onClick={() => {
                    setRows([...rows, { name: c.name, price: c.price ? moneyInput(c.price) : "" }])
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
