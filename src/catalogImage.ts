import { imageCanvas, localWorker } from "./ocr"
import { courseList, type CourseDraft } from "./courseList"

// Coordenadas relativas ao modelo de quatro colunas Nossos Cursos.
const regions: [number, number, number, string][] = [
  [0, 580, 1450, "CTÉCNICA"],
  [0, 1620, 1840, "CETERN"],
  [0, 2030, 2180, "INSET"],
  [1, 580, 1640, "ITECC"],
  [1, 1830, 1980, "CECO"],
  [1, 2170, 2390, "CEIC"],
  [2, 580, 1640, "SEI"],
  [3, 580, 1570, "SEI"],
  ...[0, 1, 2, 3].map((col): [number, number, number, string] => [col, 2930, 3810, "FAMAR"]),
]

export async function catalogImage(file: File, progress: (s: string) => void) {
  const canvas = await imageCanvas(file, 4300)
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!
  const sx = canvas.width / 2624,
    sy = canvas.height / 3855
  function yellow(x: number, y: number) {
    const [r, g, b] = ctx.getImageData(Math.round(x * sx), Math.round(y * sy), 1, 1).data
    return r > 190 && g > 120 && b < 105
  }
  const template =
    Math.abs(sx / sy - 1) < 0.02 &&
    [
      [140, 453],
      [750, 453],
      [1370, 453],
      [140, 1494],
      [140, 1904],
      [750, 1705],
      [750, 2044],
    ].filter(([x, y]) => yellow(x, y)).length >= 6
  const worker = await localWorker()
  try {
    if (!template) return courseList((await worker.recognize(canvas)).data.text)
    const { PSM } = await import("tesseract.js")
    await worker.setParameters({ tessedit_pageseg_mode: PSM.SINGLE_BLOCK })
    const items: CourseDraft[] = []
    const crop = document.createElement("canvas")
    for (const [column, top, bottom, certifier] of regions) {
      const seq = certifier === "FAMAR"
      progress("Lendo " + certifier + " · " + items.length + " cursos lidos")
      const x = Math.round((105 + 616 * column) * sx),
        y = Math.round(top * sy)
      const w = Math.round(566 * sx),
        h = Math.round((bottom - top) * sy)
      const pixels = ctx.getImageData(x, y, w, h).data
      // Uma quebra dentro do mesmo nome tem menos espaço que duas linhas da tabela.
      const bands: { start: number; end: number }[] = []
      for (let j = 0; j < h; j++) {
        let ink = 0
        for (let i = 0; i < w; i++) if (pixels[4 * (j * w + i)] < 165) ink++
        if (ink < 3) continue
        const last = bands.at(-1)
        if (!last || j - last.end > 28 * sy) bands.push({ start: j, end: j })
        else last.end = j
      }
      for (const band of bands) {
        if (band.end - band.start < 9 * sy) continue
        const height = band.end - band.start + 1
        crop.width = w
        crop.height = height + 28
        const c = crop.getContext("2d")!
        c.fillStyle = "white"
        c.fillRect(0, 0, w, crop.height)
        c.drawImage(canvas, x, y + band.start, w, height, 0, 14, w, height)
        const text = (await worker.recognize(crop)).data.text.trim().replace(/\s+/g, " ")
        const hours = seq ? text.match(/\b(\d{3,4})\s*[hH]\b/) : null
        const name = (hours ? text.replace(hours[0], "") : text).replace(/\s+/g, " ").trim()
        items.push({
          name,
          price: "",
          certifier,
          track: seq ? "Sequencial" : "Técnico",
          hours: hours ? Number(hours[1]) : undefined,
        })
      }
    }
    return { rows: items, uncertain: [], ignored: 0 }
  } finally {
    await worker.terminate()
  }
}
