/**
 * Arma la imagen (1080×1350, formato de post) que el cliente adjunta en WhatsApp:
 * render del sombrero + ficha del diseño + anticipo y entrega.
 */
import { designSpecs, designTitle, getMaterial, hatTypes, type Design } from "@/lib/configurador"

const W = 1080
const H = 1350
const OLIVE = "#2c2615"
const CREAM = "#f4f1ed"
const BROWN = "#a8764f"

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

function fitText(ctx: CanvasRenderingContext2D, text: string, max: number): string {
  if (ctx.measureText(text).width <= max) return text
  let t = text
  while (t.length > 1 && ctx.measureText(t + "…").width > max) t = t.slice(0, -1)
  return t + "…"
}

export async function composeDesignCard(design: Design, renderDataUrl: string): Promise<Blob> {
  const canvas = document.createElement("canvas")
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext("2d")!
  await document.fonts?.ready

  const serif = getComputedStyle(document.body).getPropertyValue("--font-serif").trim() || "Georgia, serif"
  const sans = "system-ui, -apple-system, Segoe UI, sans-serif"

  // Fondo
  ctx.fillStyle = CREAM
  ctx.fillRect(0, 0, W, H)

  // Encabezado
  ctx.fillStyle = OLIVE
  ctx.textBaseline = "alphabetic"
  ctx.font = `600 34px ${serif}`
  ctx.fillText("MOHOVERI", 64, 92)
  const brandW = ctx.measureText("MOHOVERI").width
  ctx.font = `italic 26px ${serif}`
  ctx.fillStyle = BROWN
  ctx.fillText("Hat Atelier", 64 + brandW + 14, 92)
  ctx.font = `500 22px ${sans}`
  ctx.fillStyle = OLIVE
  ctx.globalAlpha = 0.55
  ctx.textAlign = "right"
  ctx.fillText("DISEÑO PERSONALIZADO", W - 64, 90)
  ctx.textAlign = "left"
  ctx.globalAlpha = 1

  // Render del sombrero (recortado al centro, sin deformar)
  const img = await loadImage(renderDataUrl)
  const box = { x: 0, y: 120, w: W, h: 610 }
  // El render trae mucho aire alrededor: se acerca un poco
  const scale = Math.max(box.w / img.width, box.h / img.height) * 1.2
  const sw = box.w / scale
  const sh = box.h / scale
  ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2 - sh * 0.03, sw, sh, box.x, box.y, box.w, box.h)

  // Título
  ctx.fillStyle = OLIVE
  ctx.font = `500 52px ${serif}`
  ctx.fillText(designTitle(design), 64, 800)

  // Ficha en tres columnas: etiqueta arriba, valor abajo
  const specs = designSpecs(design).slice(0, 15)
  const cols = 3
  const gap = 32
  const colW = (W - 64 * 2 - gap * (cols - 1)) / cols
  specs.forEach((s, i) => {
    const x = 64 + (i % cols) * (colW + gap)
    const y = 862 + Math.floor(i / cols) * 64
    ctx.font = `600 17px ${sans}`
    ctx.fillStyle = BROWN
    ctx.fillText(fitText(ctx, s.label.toUpperCase(), colW), x, y)
    ctx.font = `400 25px ${sans}`
    ctx.fillStyle = OLIVE
    ctx.fillText(fitText(ctx, s.value, colW), x, y + 31)
  })

  // Pie
  const m = getMaterial(design)
  const tipo = hatTypes.find((t) => t.id === design.tipo)
  ctx.fillStyle = OLIVE
  ctx.fillRect(0, H - 150, W, 150)
  ctx.fillStyle = CREAM
  ctx.font = `500 20px ${sans}`
  ctx.globalAlpha = 0.7
  ctx.fillText("ANTICIPO", 64, H - 92)
  ctx.fillText("ELABORACIÓN", 420, H - 92)
  ctx.globalAlpha = 1
  ctx.font = `500 38px ${serif}`
  ctx.fillText(m ? `$${m.deposit.toLocaleString("es-MX")} MXN` : "-", 64, H - 46)
  ctx.fillText(tipo?.leadTime ?? "-", 420, H - 46)
  ctx.font = `400 22px ${sans}`
  ctx.textAlign = "right"
  ctx.globalAlpha = 0.8
  ctx.fillText("Hecho a mano en Navojoa, Sonora", W - 64, H - 50)
  ctx.textAlign = "left"
  ctx.globalAlpha = 1

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob"))), "image/jpeg", 0.9),
  )
}
