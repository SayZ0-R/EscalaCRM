import { useEffect, useRef, useState } from "react"
import {
  FileSpreadsheet,
  FileImage,
  UploadCloud,
  RotateCcw,
  Check,
  ClipboardPaste,
  FileText,
  ArrowLeft,
  ArrowRight,
} from "lucide-react"
import Papa from "papaparse"
import {
  columns,
  headers,
  fromMatrix,
  mapping,
  checkRows,
  type Draft,
  type Column,
} from "../shared/imports"
import { dateBR } from "../shared/dates"
import { Empty, Page, Panel, fileURL, useCRM } from "./core"

export default function Importer() {
  const { w, save, notify, open, ai, config, busy } = useCRM()
  const [rows, setRows] = useState<Draft[]>([])
  const [map, setMap] = useState<number[]>([])
  const [matrix, setMatrix] = useState<string[][]>([])
  const [name, setName] = useState("")
  const [page, setPage] = useState(0)
  const [approved, approve] = useState(false)
  const [image, setImage] = useState<File>()
  const [reading, setReading] = useState(false)
  const ref = useRef<HTMLInputElement>(null)
  const checked = checkRows(rows, w.leads)
  const valid = checked.filter((r) => r.ok).map((r) => r.data!)
  const review = checked.filter((r) => r.review && r.ok).length
  const invalid = checked.filter((r) => r.invalid).length
  const duplicates = checked.filter((r) => r.duplicate).length
  function reset() {
    setPage(0)
    setRows([])
    setMatrix([])
    approve(false)
    setImage(undefined)
  }
  async function read(file: File) {
    if (reading || busy) return
    reset()
    if (file.size > 4000000) return notify("Use arquivos de até 4 MB.", true)
    setName(file.name.slice(0, 160))
    if (["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setImage(file)
      return
    }
    setReading(true)
    try {
      let table: string[][]
      if (/\.xlsx$/i.test(file.name)) {
        const { default: readExcel } = await import("read-excel-file")
        table = (await readExcel(file)).map((r) => r.map((v) => String(v ?? "")))
      } else if (/\.csv$/i.test(file.name)) {
        let raw = await file.text()
        if (raw.includes("\uFFFD")) raw = new TextDecoder("windows-1252").decode(await file.arrayBuffer())
        const csv = Papa.parse<string[]>(raw, { skipEmptyLines: "greedy" })
        if (csv.errors.some((e) => e.type === "Quotes"))
          throw Error("Confira as aspas e os separadores do CSV.")
        table = csv.data
      } else throw Error("Use um arquivo CSV, XLSX, PNG, JPG ou WEBP.")
      table = table.filter((r) => r.some((v) => v.trim()))
      if (table.length < 2 || table.length > 2001 || table.some((r) => r.length > 100))
        throw Error("Use um cabeçalho e de 1 a 2.000 linhas, com até 100 colunas.")
      const first = table
        .slice(0, Math.min(10, table.length - 1))
        .map((r, index) => ({ index, hits: mapping(r).filter((n) => n !== -1).length }))
        .sort((a, b) => b.hits - a.hits)[0].index
      table = table.slice(first)
      const m = mapping(table[0])
      setMatrix(table)
      setMap(m)
      setRows(fromMatrix(table.slice(1), m))
    } catch (e) {
      notify(e instanceof Error ? e.message : "Falha na leitura da planilha.", true)
    } finally {
      setReading(false)
    }
  }
  useEffect(() => {
    const paste = (e: ClipboardEvent) => {
      const file = e.clipboardData?.files[0]
      if (file && file.type.startsWith("image/") && !rows.length) {
        e.preventDefault()
        void read(file)
      }
    }
    window.addEventListener("paste", paste)
    return () => window.removeEventListener("paste", paste)
  })
  async function analyze() {
    if (!image) return
    const result = (await ai({ image: await fileURL(image) })) as Partial<Draft>[] | undefined
    if (!result) return
    if (!result.length || result.length > 2000)
      return notify("A imagem precisa conter entre 1 e 2.000 registros legíveis.", true)
    setRows(
      result.map((row) => ({
        ...fromMatrix([[]], [])[0],
        ...row,
        selected: true,
        review: row.review || "Revisar extração",
      })),
    )
    setImage(undefined)
  }
  function change(i: number, patch: Partial<Draft>) {
    approve(false)
    setRows(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)))
  }
  function remap(i: number, n: number) {
    const updated = map.slice()
    updated[i] = n
    setMap(updated)
    const fresh = fromMatrix(matrix.slice(1), updated)
    setRows(rows.map((r, j) => ({ ...r, [columns[i]]: fresh[j][columns[i]] })))
    approve(false)
  }
  async function commit() {
    if (
      await save(
        {
          type: "import",
          file: name,
          rows: valid,
          detected: rows.length,
          invalid,
          duplicates,
          review,
          acceptEmail: approved,
        },
        valid.length + " lead(s) importado(s)",
      )
    )
      reset()
  }
  const show = columns.filter(
    (c, i) =>
      (map[i] >= 0 && matrix.length) ||
      ["name", "phone", "email", "course", "city", "source", "value"].includes(c),
  )
  const start = page * 25
  return (
    <Page
      title="Importação inteligente"
      subtitle="Revise e corrija os dados antes de incluir novos leads."
      tools={
        rows.length || image ? (
          <button onClick={reset}>
            <ArrowLeft />
            Escolher outro arquivo
          </button>
        ) : null
      }
    >
      {!rows.length && !image && (
        <Panel>
          <div className="pad">
            <input
              hidden
              ref={ref}
              type="file"
              accept=".csv,.xlsx,image/png,image/jpeg,image/webp"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) void read(f)
                e.target.value = ""
              }}
            />
            <button
              className="drop"
              disabled={reading}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault()
                const file = e.dataTransfer.files[0]
                if (file) void read(file)
              }}
              onClick={() => ref.current?.click()}
            >
              <span className="tile blue">
                <UploadCloud />
              </span>
              <h2>{reading ? "Lendo arquivo…" : "Arraste seu arquivo aqui"}</h2>
              <p>Escolha uma planilha ou cole uma captura de tela com Ctrl + V.</p>
              <span className="button primary">Selecionar arquivo</span>
              <small>Até 4 MB · 2.000 linhas por lote</small>
            </button>
            <div className="formats">
              {(
                [
                  [FileSpreadsheet, "Excel (.xlsx)"],
                  [FileText, "CSV"],
                  [FileImage, "PNG, JPG e WEBP"],
                  [ClipboardPaste, "Colar imagem"],
                ] as const
              ).map(([Icon, name]) => (
                <span key={String(name)}>
                  <Icon />
                  {String(name)}
                </span>
              ))}
            </div>
            <small>
              Planilhas são lidas neste navegador. A extração de imagens requer a OpenAI e confirmação antes
              do envio.
            </small>
          </div>
        </Panel>
      )}
      {image && (
        <Panel title={name}>
          <div className="pad stack">
            <p>
              {config.ai
                ? "A imagem será enviada à OpenAI para extração. Confira se pode compartilhar os dados. O CRM não salva a imagem original."
                : "Configure OPENAI_API_KEY e OPENAI_MODEL no servidor para extrair dados de imagens. CSV e Excel funcionam localmente."}
            </p>
            <button className="primary" disabled={!config.ai || busy} onClick={analyze}>
              {busy ? "Extraindo…" : "Enviar para extração"}
            </button>
          </div>
        </Panel>
      )}
      {!!rows.length && (
        <Panel title={"Revisão · " + name}>
          <div className="pad stack">
            {matrix.length > 0 && (
              <details open={map[0] < 0 || map[1] < 0}>
                <summary>Mapear colunas</summary>
                <div className="cards">
                  {columns.map((c: Column, i) => (
                    <label className="field" key={c}>
                      <span>{headers[c][0]}</span>
                      <select value={map[i]} onChange={(e) => remap(i, Number(e.target.value))}>
                        <option value={-1}>Ignorar</option>
                        {matrix[0].map((s, j) => (
                          <option key={j} value={j}>
                            {s || "Coluna " + (j + 1)}
                          </option>
                        ))}
                      </select>
                    </label>
                  ))}
                </div>
              </details>
            )}
            <div className="tools">
              <b>{rows.length} identificados</b>
              <span className="green">{valid.length} para importar</span>
              <span>{duplicates} duplicados</span>
              <span>{invalid} inválidos</span>
              <span>{review} para revisar</span>
            </div>
          </div>
          <div className="scroll preview">
            <table>
              <thead>
                <tr>
                  <th>
                    <input
                      type="checkbox"
                      aria-label="Selecionar todos"
                      checked={rows.every((r) => r.selected)}
                      onChange={(e) => {
                        approve(false)
                        setRows(rows.map((r) => ({ ...r, selected: e.target.checked })))
                      }}
                    />
                  </th>
                  <th>Situação</th>
                  {show.map((c) => (
                    <th key={c}>{headers[c][0]}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.slice(start, start + 25).map((r, n) => {
                  const i = n + start,
                    check = checked[i]
                  return (
                    <tr key={i}>
                      <td>
                        <input
                          type="checkbox"
                          checked={r.selected}
                          onChange={(e) => change(i, { selected: e.target.checked })}
                          aria-label={"Importar linha " + (i + 1)}
                        />
                      </td>
                      <td
                        className={
                          check.invalid || check.duplicate ? "red" : check.review ? "amber" : "green"
                        }
                        title={check.status}
                      >
                        {check.status}
                      </td>
                      {show.map((c) => (
                        <td key={c}>
                          <input
                            value={r[c]}
                            aria-label={headers[c][0] + " " + (i + 1)}
                            onChange={(e) => change(i, { [c]: e.target.value })}
                          />
                        </td>
                      ))}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <div className="toolbar">
            {rows.length > 25 && (
              <>
                <button title="Página anterior" disabled={!page} onClick={() => setPage(page - 1)}>
                  <ArrowLeft />
                </button>
                {page + 1} de {Math.ceil(rows.length / 25)}
                <button
                  title="Próxima página"
                  disabled={start + 25 >= rows.length}
                  onClick={() => setPage(page + 1)}
                >
                  <ArrowRight />
                </button>
              </>
            )}
            <small>Linhas inválidas ou duplicadas ficam de fora.</small>
            {!!review && (
              <label className="check">
                <input type="checkbox" checked={approved} onChange={(e) => approve(e.target.checked)} />
                Revisei os alertas e confirmo os dados.
              </label>
            )}
            <div className="spacer" />
            <button
              className="primary"
              disabled={busy || !valid.length || (!!review && !approved)}
              onClick={commit}
            >
              <Check />
              Importar {valid.length} lead(s)
            </button>
          </div>
        </Panel>
      )}
      <Panel title="Histórico de importações">
        {!w.imports.length ? (
          <Empty title="Nenhuma importação realizada" icon={<FileSpreadsheet />} />
        ) : (
          w.imports.map((b) => (
            <div className="task" key={b.id}>
              <div className="grow">
                <b>
                  {b.file} · {dateBR(b.at)}
                </b>
                <small>
                  {b.detected} identificados · {b.ids.length} importados · {b.duplicates} duplicados ·{" "}
                  {b.invalid} inválidos · {b.review} revisados
                </small>
              </div>
              {b.undone === undefined ? (
                <button
                  onClick={() =>
                    open({
                      kind: "confirm",
                      title: "Desfazer importação?",
                      body: "Somente os leads deste lote que continuam sem alterações ou vínculos serão removidos.",
                      action: () => save({ type: "undo", id: b.id }, "Lote desfeito"),
                    })
                  }
                >
                  <RotateCcw />
                  Desfazer
                </button>
              ) : (
                <small>Desfeito · {b.undone} removido(s)</small>
              )}
            </div>
          ))
        )}
      </Panel>
    </Page>
  )
}
