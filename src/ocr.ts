import { ensure } from "../shared/finance"
export async function imageCanvas(file: File, limit = 2400) {
  ensure(
    /^image\/(png|jpeg|webp)$/.test(file.type) && file.size <= 8000000,
    "Escolha uma imagem PNG, JPEG ou WebP de até 8 MB.",
  )
  const bitmap = await createImageBitmap(file)
  const canvas = document.createElement("canvas")
  const scale = Math.min(1, limit / Math.max(bitmap.width, bitmap.height))
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const ctx = canvas.getContext("2d")!
  ctx.fillStyle = "white"
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return canvas
}
export async function localWorker() {
  const { createWorker, OEM } = await import("tesseract.js")
  const base = location.origin + "/api/ocr/"
  return createWorker("por", OEM.LSTM_ONLY, {
    workerPath: base + "worker.min.js",
    corePath: base + "tesseract-core-lstm.wasm.js",
    langPath: base.slice(0, -1),
    cacheMethod: "none",
    errorHandler: () => {},
  })
}
export async function readImage(file: File) {
  const canvas = await imageCanvas(file)
  const worker = await localWorker()
  try {
    return (await worker.recognize(canvas)).data.text
  } finally {
    await worker.terminate()
  }
}
