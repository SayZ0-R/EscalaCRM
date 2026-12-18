import { brl, net, ratio, moneyInput } from "../shared/finance"
import type { Quote } from "../shared/model"
import { today, dateBR } from "../shared/dates"

export function proposalPNG(q: Quote, name: string, org: string, seller: string) {
  const total = net(q.price, q.discount, q.percent)
  const canvas = document.createElement("canvas")
  canvas.width = 1080
  canvas.height = 1350
  const ctx = canvas.getContext("2d")!
  const ink = "#10254a",
    blue = "#205ddd",
    mist = "#d3e2ff"
  function box(x: number, y: number, width: number, height: number, color: string, r = 0) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.roundRect(x, y, width, height, r)
    ctx.fill()
  }
  function text(value: string, x: number, y: number, size: number, color = ink, weight = 550, max = 920) {
    ctx.font = weight + " " + size + "px 'Inter Variable', sans-serif"
    ctx.fillStyle = color
    ctx.fillText(value, x, y, max)
  }
  function lines(value: string, y: number, size: number, color: string) {
    let a = "",
      b = ""
    ctx.font = "700 " + size + "px 'Inter Variable', sans-serif"
    for (const word of value.split(/\s+/)) {
      if (!b && ctx.measureText((a + " " + word).trim()).width < 900) a = (a + " " + word).trim()
      else b = (b + " " + word).trim()
    }
    text(a, 80, y, size, color, 700)
    if (b) text(b, 80, y + size + 6, size, color, 700)
  }
  box(0, 0, 1080, 1350, "#f2f6fc")
  box(0, 0, 1080, 424, ink)
  ctx.save()
  ctx.translate(940, 0)
  ctx.rotate(0.5)
  for (let i = 0; i < 4; i++) box(i * 76, -250, 48, 530, "#1c3a69", 24)
  ctx.restore()
  box(80, 74, 12, 44, "#64b6ff", 5)
  text(org, 112, 109, 40, "white", 700, 650)
  text("PROPOSTA COMERCIAL", 80, 200, 26, mist, 650)
  lines(q.course, 289, 66, "white")
  text("PREPARADA PARA", 80, 508, 24, blue, 700)
  lines(name, 567, 44, ink)
  box(60, 664, 960, 414, "white", 32)
  text("Valor original", 106, 742, 33)
  text(brl(q.price), 610, 742, 34, ink, 650, 350)
  const percent = q.percent ? q.discount : ratio(q.price - total, 10000, q.price)
  text("Desconto de " + moneyInput(percent).replace(",00", "") + "%", 106, 814, 33)
  text("− " + brl(q.price - total), 610, 814, 34, "#04795a", 650, 350)
  box(106, 854, 868, 2, "#dce5f1")
  text("Valor negociado", 106, 929, 34)
  text(brl(total), 490, 935, 60, blue, 750, 475)
  const part = Math.floor(total / q.parts),
    rest = total % q.parts
  text(
    q.parts === 1
      ? "À vista"
      : rest
        ? "1ª de " + brl(part + rest) + " + " + (q.parts - 1) + " × " + brl(part)
        : q.parts + " parcelas de " + brl(part),
    106,
    1013,
    37,
    ink,
    650,
    860,
  )
  text("Consultor comercial", 80, 1170, 28, blue)
  text(seller, 80, 1228, 43, ink, 700, 690)
  text(dateBR(today()), 792, 1226, 31, ink, 500, 220)
  text("Condições comerciais sujeitas à confirmação da instituição.", 80, 1300, 26, "#526782")
  return canvas.toDataURL("image/png")
}
