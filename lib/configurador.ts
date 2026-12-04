/**
 * Datos del configurador /disena.
 * Todas las opciones viven aquí: para agregar un material, color, horma, etc. solo se edita este archivo.
 * `example: true` marca datos de ejemplo pendientes de confirmar con el atelier.
 */

export type HatType = "texana" | "sombrero"

export type ColorOption = { id: string; label: string; hex: string; example?: boolean }

export type MaterialOption = {
  id: string
  type: HatType
  label: string
  description: string
  /** Anticipo en MXN. */
  deposit: number
  colors: ColorOption[]
  /** Costo extra del tafilete personalizado: número = MXN, 0 = incluido, null = se confirma. */
  tafileteCost: number | null
  /** El cliente describe el material y el atelier lo busca. */
  custom?: boolean
}

export const hatTypes: { id: HatType; label: string; description: string; leadTime: string }[] = [
  {
    id: "texana",
    label: "Texana",
    description: "Fieltro de lana, pelo de conejo o pelo de castor.",
    leadTime: "21 días",
  },
  {
    id: "sombrero",
    label: "Sombrero",
    description: "Panamá original o papel japonés en distintos grados.",
    leadTime: "21 a 28 días",
  },
]

const feltExampleColors: ColorOption[] = [
  { id: "negro", label: "Negro", hex: "#1d1a17", example: true },
  { id: "chocolate", label: "Chocolate", hex: "#4a3121", example: true },
  { id: "arena", label: "Arena", hex: "#c9ae8c", example: true },
  { id: "gris-oxford", label: "Gris Oxford", hex: "#56565a", example: true },
  { id: "vino", label: "Vino", hex: "#5c1f27", example: true },
]

const strawExampleColors: ColorOption[] = [
  { id: "natural", label: "Natural", hex: "#e3cf9e", example: true },
  { id: "blanco", label: "Blanco", hex: "#f1ebdd", example: true },
  { id: "negro", label: "Negro", hex: "#1d1a17", example: true },
  { id: "cafe", label: "Café", hex: "#7a5636", example: true },
]

const paperGrades = [
  { id: "g5", label: "Papel japonés G5" },
  { id: "g3-2x2", label: "Papel japonés grado 3 · 2x2" },
  { id: "g3-1x1", label: "Papel japonés grado 3 · 1x1" },
  { id: "g2-2x2", label: "Papel japonés grado 2 · 2x2" },
  { id: "g2-1x1", label: "Papel japonés grado 2 · 1x1" },
  { id: "g1-1x1", label: "Papel japonés grado 1 · 1x1" },
]

export const materials: MaterialOption[] = [
  {
    id: "lana",
    type: "texana",
    label: "Lana",
    description: "Fieltro de lana, firme y versátil.",
    deposit: 500,
    colors: feltExampleColors,
    tafileteCost: 500,
  },
  {
    id: "conejo",
    type: "texana",
    label: "Pelo de conejo",
    description: "Fieltro fino, suave y ligero.",
    deposit: 1000,
    colors: feltExampleColors,
    tafileteCost: 0,
  },
  {
    id: "castor",
    type: "texana",
    label: "Pelo de castor",
    description: "El fieltro más fino y durable.",
    deposit: 1500,
    colors: [
      { id: "negro", label: "Negro", hex: "#1d1a17" },
      { id: "beige", label: "Beige", hex: "#cbb594" },
      { id: "gris", label: "Gris", hex: "#7d7b77" },
      { id: "natural", label: "Natural", hex: "#a58460" },
    ],
    tafileteCost: 0,
  },
  {
    id: "panama",
    type: "sombrero",
    label: "Panamá original",
    description: "Paja toquilla tejida a mano.",
    deposit: 500,
    colors: strawExampleColors,
    tafileteCost: null,
  },
  ...paperGrades.map((g) => ({
    id: g.id,
    type: "sombrero" as const,
    label: g.label,
    description: "Fibra de papel japonés.",
    deposit: 500,
    colors: strawExampleColors,
    tafileteCost: null,
  })),
  {
    id: "otro",
    type: "sombrero",
    label: "Otro material",
    description: "Dinos qué buscas y lo conseguimos.",
    deposit: 500,
    colors: [],
    tafileteCost: null,
    custom: true,
  },
]

export const hormas = [
  { id: "yori", label: "Yori" },
  { id: "yoreme", label: "Yoreme" },
  { id: "sinaloa", label: "Sinaloa" },
  { id: "lagos", label: "Lagos" },
  { id: "personalizada", label: "Personalizada" },
] as const
export type HormaId = (typeof hormas)[number]["id"]

export const alas = [
  { id: "horma", label: "Según la horma", description: "El ala que corresponde a la horma elegida." },
  { id: "personalizada", label: "Personalizada", description: "Ancho o curvatura a tu medida." },
] as const

export const toquillas = [
  {
    id: "lana",
    label: "Lana con hebilla",
    description: "Toquilla de lana del mismo color del sombrero, con hebilla.",
    cost: "Incluida",
    allowsExtras: true,
  },
  {
    id: "biplay",
    label: "Biplay de color",
    description: "Toquilla biplay en el color que elijas.",
    cost: "Incluida",
    allowsExtras: true,
  },
  {
    id: "exotica",
    label: "Piel exótica con hebilla",
    description: "Toquilla de piel exótica con hebilla.",
    cost: "Se cotiza",
    allowsExtras: false,
  },
  {
    id: "talabarteria",
    label: "Talabartería personalizada",
    description: "Trabajo de talabartería hecho a tu diseño.",
    cost: "$500 a $900",
    allowsExtras: false,
  },
] as const
export type ToquillaId = (typeof toquillas)[number]["id"]

export const brillos = [
  { id: "plata", label: "Plata", hex: "#d9dbe0" },
  { id: "dorado", label: "Dorado", hex: "#d6b25e" },
  { id: "beige", label: "Beige", hex: "#e3d3b4" },
  { id: "rosa", label: "Rosa", hex: "#efb6c8" },
  { id: "rosegold", label: "Rose gold", hex: "#d7a08b" },
  { id: "verde", label: "Verde", hex: "#4f9d6c" },
  { id: "turquesa", label: "Turquesa", hex: "#40b7b5" },
  { id: "negro-negro", label: "Negro / negro", hex: "#1d1a17" },
  { id: "negro-plata", label: "Negro / plata", hex: "#6b6d72" },
] as const

export const LETRAS_MAX = 3
export const letrasColores = [
  { id: "plateado", label: "Plateado", hex: "#cfd2d8" },
  { id: "dorado", label: "Dorado", hex: "#d6b25e" },
] as const

export const plumas = [
  { id: "ninguna", label: "Sin pluma", description: "" },
  { id: "basica", label: "Básica", description: "4 colores, original." },
  { id: "mediana", label: "Mediana", description: "Sujeta a existencia." },
  { id: "grande", label: "Grande", description: "Sujeta a existencia." },
] as const
export type PlumaId = (typeof plumas)[number]["id"]

export const grabadoPosiciones = [
  { id: "fi", label: "Frente izquierda" },
  { id: "fd", label: "Frente derecha" },
  { id: "di", label: "Detrás izquierda" },
  { id: "dd", label: "Detrás derecha" },
  { id: "ci", label: "Costado izquierdo" },
  { id: "cd", label: "Costado derecho" },
  { id: "bi", label: "Borde de falda izquierda" },
  { id: "bd", label: "Borde de falda derecha" },
] as const
export type GrabadoPos = (typeof grabadoPosiciones)[number]["id"]

export const tallaSistemas = [
  { id: "cm", label: "Centímetros", placeholder: "Ej. 58" },
  { id: "mx", label: "Talla MX", placeholder: "Ej. 58" },
  { id: "us", label: "Talla US", placeholder: "Ej. 7 1/4" },
  { id: "nose", label: "No sé mi talla", placeholder: "" },
] as const
export type TallaSistema = (typeof tallaSistemas)[number]["id"]

export const tallaReels = {
  medir: "https://www.instagram.com/reel/DK-cmDsydyx/",
  conversion: "https://www.instagram.com/reel/DMYi8paytQ2/",
}

export const entregas = [
  { id: "nacional", label: "Envío nacional", description: "A cualquier parte de México." },
  { id: "internacional", label: "Envío internacional", description: "Estados Unidos y otros países." },
  { id: "recoger", label: "Recoger en Navojoa", description: "Te compartimos la ubicación privada." },
  { id: "showroom", label: "Showroom privado", description: "Visita con cita previa." },
  { id: "videollamada", label: "Videollamada", description: "Te asesoramos en línea." },
] as const
export type EntregaId = (typeof entregas)[number]["id"]

export const politicaPersonalizados =
  "Los productos personalizados no tienen cambio ni devolución. Los modelos en stock solo tienen cambio de talla y el envío corre por cuenta del cliente."

export const entregaStock = "Modelos en stock: envío en 2 días hábiles, o de 2 a 4 días hábiles si llevan cambios."

/* ---------- Estado del diseño ---------- */

export type Design = {
  tipo?: HatType
  material?: string
  materialOtro?: string
  color?: string
  horma?: HormaId
  hormaNota?: string
  ala: "horma" | "personalizada"
  alaNota?: string
  toquilla?: ToquillaId
  biplayColor?: string
  brillo?: string
  letras?: string
  letrasColor?: "plateado" | "dorado"
  pluma: PlumaId
  plumaColor?: string
  grabado: Partial<Record<GrabadoPos, string>>
  grabadoWhatsapp?: boolean
  tafilete?: string
  tallaSistema?: TallaSistema
  talla?: string
  entrega?: EntregaId
  nombre?: string
  ciudad?: string
  notas?: string
}

export const emptyDesign: Design = { ala: "horma", pluma: "ninguna", grabado: {} }

export const steps = [
  { id: "tipo", label: "Tipo" },
  { id: "material", label: "Material y color" },
  { id: "horma", label: "Horma y ala" },
  { id: "toquilla", label: "Toquilla" },
  { id: "plumas", label: "Plumas" },
  { id: "grabado", label: "Grabado y tafilete" },
  { id: "talla", label: "Talla" },
  { id: "entrega", label: "Entrega y datos" },
  { id: "resumen", label: "Resumen" },
] as const

export function getMaterial(d: Design) {
  return materials.find((m) => m.id === d.material && m.type === d.tipo)
}

export function getColor(d: Design) {
  return getMaterial(d)?.colors.find((c) => c.id === d.color)
}

/** Devuelve un mensaje si falta algo en el paso, o null si se puede avanzar. */
export function validateStep(index: number, d: Design): string | null {
  switch (steps[index]?.id) {
    case "tipo":
      return d.tipo ? null : "Elige texana o sombrero."
    case "material": {
      const m = getMaterial(d)
      if (!m) return "Elige un material."
      if (m.custom) return d.materialOtro?.trim() ? null : "Describe el material que buscas."
      return d.color ? null : "Elige un color."
    }
    case "horma":
      if (!d.horma) return "Elige una horma."
      if (d.horma === "personalizada" && !d.hormaNota?.trim()) return "Describe la horma que quieres."
      if (d.ala === "personalizada" && !d.alaNota?.trim()) return "Describe el ala que quieres."
      return null
    case "toquilla":
      if (!d.toquilla) return "Elige una toquilla."
      if (d.toquilla === "biplay" && !d.biplayColor?.trim()) return "Indica el color del biplay."
      if (d.letras?.trim() && !d.letrasColor) return "Elige el color de las letras."
      return null
    case "talla":
      if (!d.tallaSistema) return "Indica tu talla o elige “No sé mi talla”."
      if (d.tallaSistema !== "nose" && !d.talla?.trim()) return "Escribe tu talla."
      return null
    case "entrega":
      if (!d.entrega) return "Elige cómo quieres recibirlo."
      if (!d.nombre?.trim()) return "Escribe tu nombre."
      if (!d.ciudad?.trim()) return "Escribe tu ciudad."
      return null
    default:
      return null
  }
}

/** Extras con costo, para el resumen. */
export function costExtras(d: Design): { label: string; cost: string }[] {
  const out: { label: string; cost: string }[] = []
  const t = toquillas.find((x) => x.id === d.toquilla)
  if (t && (t.id === "exotica" || t.id === "talabarteria")) out.push({ label: t.label, cost: t.cost })
  if (d.tafilete?.trim()) {
    const c = getMaterial(d)?.tafileteCost
    if (c !== 0)
      out.push({
        label: "Tafilete personalizado",
        cost: c == null ? "Se confirma" : `+$${c.toLocaleString("es-MX")}`,
      })
  }
  if (d.horma === "personalizada") out.push({ label: "Horma personalizada", cost: "Se confirma" })
  if (d.ala === "personalizada") out.push({ label: "Ala personalizada", cost: "Se confirma" })
  return out
}

/* ---------- URL ---------- */

/** Codifica el diseño para la URL. Nombre, ciudad y notas no se incluyen para no exponer datos personales. */
export function encodeDesign(d: Design): string {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { nombre, ciudad, notas, ...rest } = d
  const json = JSON.stringify(rest)
  const bytes = new TextEncoder().encode(json)
  let bin = ""
  bytes.forEach((b) => (bin += String.fromCharCode(b)))
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

export function decodeDesign(s: string): Design | null {
  try {
    const b64 = s.replace(/-/g, "+").replace(/_/g, "/")
    const bin = atob(b64)
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0))
    const parsed = JSON.parse(new TextDecoder().decode(bytes))
    if (!parsed || typeof parsed !== "object") return null
    return { ...emptyDesign, ...parsed, grabado: { ...(parsed.grabado ?? {}) } }
  } catch {
    return null
  }
}

/* ---------- Mensaje ---------- */

export function buildMessage(d: Design, link?: string): string {
  const m = getMaterial(d)
  const tipo = hatTypes.find((t) => t.id === d.tipo)
  const color = getColor(d)
  const horma = hormas.find((h) => h.id === d.horma)
  const toq = toquillas.find((t) => t.id === d.toquilla)
  const pluma = plumas.find((p) => p.id === d.pluma)
  const talla = tallaSistemas.find((t) => t.id === d.tallaSistema)
  const entrega = entregas.find((e) => e.id === d.entrega)
  const brillo = brillos.find((b) => b.id === d.brillo)

  const lines: string[] = ["Hola Mohoveri, quiero cotizar este diseño:", ""]
  lines.push(`• Tipo: ${tipo?.label ?? "-"}`)
  lines.push(`• Material: ${m?.custom ? `Otro: ${d.materialOtro}` : (m?.label ?? "-")}`)
  if (color) lines.push(`• Color: ${color.label}`)
  lines.push(`• Horma: ${horma?.label ?? "-"}${d.horma === "personalizada" && d.hormaNota ? ` (${d.hormaNota})` : ""}`)
  lines.push(`• Ala: ${d.ala === "personalizada" ? `Personalizada (${d.alaNota ?? ""})` : "Según la horma"}`)
  lines.push(`• Toquilla: ${toq?.label ?? "-"}${d.toquilla === "biplay" && d.biplayColor ? ` (${d.biplayColor})` : ""}`)
  if (toq?.allowsExtras) {
    if (brillo) lines.push(`   - Tira de brillos: ${brillo.label}`)
    if (d.letras?.trim()) lines.push(`   - Letras: ${d.letras.trim().toUpperCase()} (${d.letrasColor ?? "-"})`)
  }
  lines.push(`• Pluma: ${pluma?.label ?? "-"}${d.pluma !== "ninguna" && d.plumaColor ? ` (${d.plumaColor})` : ""}`)

  const grab = grabadoPosiciones.filter((p) => d.grabado[p.id]?.trim())
  if (grab.length || d.grabadoWhatsapp) {
    lines.push("• Grabado:")
    grab.forEach((p) => lines.push(`   - ${p.label}: ${d.grabado[p.id]!.trim()}`))
    if (d.grabadoWhatsapp) lines.push("   - Diseño personalizado, lo explico por aquí")
  }
  if (d.tafilete?.trim()) lines.push(`• Tafilete: ${d.tafilete.trim()}`)
  lines.push(`• Talla: ${d.tallaSistema === "nose" ? "No sé mi talla" : `${d.talla ?? ""} (${talla?.label ?? ""})`}`)
  lines.push(`• Entrega: ${entrega?.label ?? "-"}`)
  lines.push("")
  lines.push(`Nombre: ${d.nombre ?? ""}`)
  lines.push(`Ciudad: ${d.ciudad ?? ""}`)
  if (d.notas?.trim()) lines.push(`Notas: ${d.notas.trim()}`)
  lines.push("")
  lines.push("Acepto la política de no cambios ni devoluciones en productos personalizados.")
  if (link) lines.push("", `Ver diseño: ${link}`)
  return lines.join("\n")
}
