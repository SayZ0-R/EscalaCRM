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
import { readImage } from "./ocr"
import { isSource, leadTable, printLeads } from "./printLeads"
import { pastedSheet } from "./pastedSheet"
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
  const [recognized, setRecognized] = useState("")
  const [cells, setCells] = useState("")
  const [sheetHeader, setSheetHeader] = useState<boolean>()
  const [ignored, setIgnored] = useState(0)
  const ref = useRef<HTMLInputElement>(null)
  const checked = checkRows(
    rows.map((row) => (isSource(row.name) ? { ...row, name: "" } : row)),
    w.leads,
  )
  const valid = checked.filter((r) => r.ok).map((r) => r.data!)
  const review = checked.filter((r) => r.review && r.ok).length
  const invalid = checked.filter((r) => r.invalid).length
  const duplicates = checked.filter((r) => r.duplicate).length
  function reset() {
    setPage(0)
    setRows([])
    setMatrix([])
    setRecognized("")
    setCells("")
    setSheetHeader(undefined)
    setIgnored(0)
    approve(false)
    setImage(undefined)
  }
  function loadTable(table: string[][], m: number[]) {
    const result = leadTable(table, m)
    if (result.table.length < 2)
      throw Error("Encontrei apenas títulos ou origens. Inclua o nome e o telefone dos contatos.")
    setMatrix(result.table)
    setMap(m)
    setRows(fromMatrix(result.table.slice(1), m))
    setIgnored(result.ignored)
  }
  function analyzeCells(header?: boolean) {
    try {
      if (
        header === undefined &&
        /^(?:nome(?: completo| do lead)?|cliente)\s*[:\t]/im.test(cells) &&
        /^(?:telefone|celular|whatsapp|fone|tel)\s*[:\t]/im.test(cells)
      ) {
        if (new Blob([cells]).size > 4000000) throw Error("Cole até 4 MB por vez.")
        const list = printLeads(cells)
        if (!list.length || list.length > 2000)
          throw Error("Confira os telefones com DDD e o limite de 2.000 contatos.")
        setName("Contatos colados")
        setRows(list)
        return
      }
      const sheet = pastedSheet(cells, header)
      loadTable(sheet.table, sheet.map)
      setName("Planilha colada")
      setSheetHeader(sheet.hasHeader)
      setPage(0)
      approve(false)
    } catch (e) {
      notify(e instanceof Error ? e.message : "Confira as células copiadas.", true)
    }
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
      const m = mapping(table[0], table.slice(1))
      loadTable(table, m)
    } catch (e) {
      notify(e instanceof Error ? e.message : "Falha na leitura da planilha.", true)
    } finally {
      setReading(false)
    }
  }
  useEffect(() => {
    const paste = (e: ClipboardEvent) => {
      if (reading || busy || rows.length || image || e.defaultPrevented) return
      const file = e.clipboardData?.files[0]
      const text = e.clipboardData?.getData("text/plain")
      if (text?.trim() && (!file || text.includes("\t"))) {
        if (e.target instanceof HTMLElement && e.target.closest("input,textarea,[contenteditable]")) return
        e.preventDefault()
        setCells(text)
      } else if (file && file.type.startsWith("image/")) {
        e.preventDefault()
        void read(file)
      }
    }
    window.addEventListener("paste", paste)
    return () => window.removeEventListener("paste", paste)
  })
  async function localRead() {
    if (!image || reading || busy) return
    setReading(true)
    try {
      const text = await readImage(image)
      setRecognized(text)
      const drafts = printLeads(text)
      if (!drafts.length)
        return notify("Não encontrei telefone com DDD. Recorte o print e tente novamente.", true)
      if (drafts.length > 2000) return notify("Use até 2.000 contatos por imagem.", true)
      setRows(drafts)
      setImage(undefined)
    } catch {
      notify("Não consegui ler o print. Tente uma imagem mais nítida em PNG ou JPG.", true)
    } finally {
      setReading(false)
    }
  }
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
          <button onClick={reset} disabled={reading || busy}>
            <ArrowLeft />
            Escolher outro arquivo
          </button>
        ) : null
      }
    >
      {!rows.length && !image && (
        <Panel title="Colar dados da planilha">
          <div className="pad stack">
            <label htmlFor="sheet-paste">
              Copie as células do Excel ou Google Planilhas e cole aqui com Ctrl + V. Inclua os títulos das
              colunas se puder.
            </label>
            <textarea
              id="sheet-paste"
              rows={3}
              wrap="off"
              spellCheck={false}
              disabled={reading || busy}
              value={cells}
              onChange={(e) => setCells(e.target.value)}
              placeholder={"Nome\tTelefone\tE-mail\nAna Silva\t(11) 98765-4321\tana@example.com"}
            />
            <div className="toolbar">
              <button
                className="primary"
                disabled={!cells.trim() || reading || busy}
                onClick={() => analyzeCells()}
              >
                <ClipboardPaste />
                Analisar dados
              </button>
              {cells && <button onClick={() => setCells("")}>Limpar</button>}
              <small>Até 2.000 contatos. Revise os dados antes de importar.</small>
            </div>
          </div>
        </Panel>
      )}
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
              Leitura gratuita neste navegador. Para prints, use um contato por linha com nome e telefone
              com DDD.
            </small>
          </div>
        </Panel>
      )}
      {image && (
        <Panel title={name}>
          <div className="pad stack">
            <p>
              O OCR gratuito lê o print neste navegador. Confira nomes, telefones e e-mails antes de
              importar.
            </p>
            <button className="primary" disabled={reading || busy} onClick={localRead}>
              {reading ? "Lendo print…" : "Ler print com OCR gratuito"}
            </button>
            {recognized && (
              <details>
                <summary>Texto reconhecido</summary>
                <pre style={{ whiteSpace: "pre-wrap" }}>{recognized}</pre>
              </details>
            )}
            {config.ai && (
              <details>
                <summary>Alternativa com OpenAI</summary>
                <p>Esta opção envia a imagem à OpenAI e pode gerar custos.</p>
                <button disabled={reading || busy} onClick={analyze}>
                  Enviar para a OpenAI
                </button>
              </details>
            )}
          </div>
        </Panel>
      )}
      {!!rows.length && (
        <Panel title={"Revisão · " + name}>
          {sheetHeader !== undefined && (
            <div className="pad toolbar">
              <label className="check">
                <input
                  type="checkbox"
                  checked={sheetHeader}
                  disabled={busy}
                  onChange={(e) => analyzeCells(e.target.checked)}
                />
                Primeira linha contém títulos
              </label>
              <button
                disabled={busy}
                onClick={() => {
                  reset()
                  setCells(cells)
                }}
              >
                Editar dados colados
              </button>
              <small>Alterar os títulos refaz a leitura e descarta edições da tabela.</small>
            </div>
          )}
          {recognized && (
            <details className="pad">
              <summary>Conferir texto reconhecido pelo OCR</summary>
              <pre style={{ whiteSpace: "pre-wrap" }}>{recognized}</pre>
            </details>
          )}
          <div className="pad stack">
            {rows.some((row) => isSource(row.name)) && (
              <p className="notice">
                Uma origem apareceu na coluna Nome. Corrija o nome ou ajuste o mapeamento para liberar o
                contato.
              </p>
            )}
            {matrix.length > 0 && (
              <details open={map[0] < 0 || map[1] < 0 || sheetHeader === false}>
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
              {ignored > 0 && <span>{ignored} linhas de contexto fora do cadastro</span>}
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
