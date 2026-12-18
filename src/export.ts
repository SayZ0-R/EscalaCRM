import Papa from "papaparse"
export async function download(name: string, rows: string[][], xlsx = false) {
  if (xlsx) {
    const { default: write } = await import("write-excel-file/browser")
    await write(
      rows.map((row, i) =>
        row.map((value) => ({ type: String, value, ...(i ? {} : { fontWeight: "bold" as const }) })),
      ),
      { columns: rows[0].map(() => ({ width: 25 })) },
    ).toFile(name + ".xlsx")
    return
  }
  const csv = Papa.unparse(rows, { delimiter: ";", escapeFormulae: /^\s*[=+\-@\t\r]/ })
  const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }))
  const link = document.createElement("a")
  link.href = url
  link.download = name + ".csv"
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
