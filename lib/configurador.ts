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

/** Colores reales de texana (lana y pelo de conejo), confirmados por el atelier. */
const feltColors: ColorOption[] = [
  { id: "negro", label: "Negro", hex: "#1d1a17" },
  { id: "blanco", label: "Blanco", hex: "#ece6da" },
  { id: "gris", label: "Gris", hex: "#6f6f72" },
  { id: "vino", label: "Vino", hex: "#6e1f2b" },
  { id: "rosa", label: "Rosa", hex: "#e58fb4" },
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
    colors: feltColors,
    tafileteCost: 500,
  },
  {
    id: "conejo",
    type: "texana",
    label: "Pelo de conejo",
    description: "Fieltro fino, suave y ligero.",
    deposit: 1000,
    colors: feltColors,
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

/** Diseño inicial: el visor arranca con un sombrero completo, como Nike By You. */
export const defaultDesign: Design = {
  ...emptyDesign,
  tipo: "texana",
  material: "lana",
  color: "negro",
  horma: "yori",
  toquilla: "lana",
}

export type SectionId =
  | "tipo"
  | "material"
  | "color"
  | "horma"
  | "ala"
  | "toquilla"
  | "brillos"
  | "letras"
  | "pluma"
  | "grabado"
  | "tafilete"
  | "talla"

export const sectionLabels: Record<SectionId, string> = {
  tipo: "Tipo",
  material: "Material",
  color: "Color",
  horma: "Horma",
  ala: "Ala",
  toquilla: "Toquilla",
  brillos: "Tira de brillos",
  letras: "Letras",
  pluma: "Pluma",
  grabado: "Grabado",
  tafilete: "Tafilete",
  talla: "Talla",
}

/** Secciones visibles según el diseño actual. */
export function visibleSections(d: Design): SectionId[] {
  const out: SectionId[] = ["tipo", "material"]
  if (!getMaterial(d)?.custom) out.push("color")
  out.push("horma", "ala", "toquilla")
  if (toquillas.find((t) => t.id === d.toquilla)?.allowsExtras) out.push("brillos", "letras")
  out.push("pluma", "grabado", "tafilete", "talla")
  return out
}

export function getMaterial(d: Design) {
  return materials.find((m) => m.id === d.material && m.type === d.tipo)
}

export function getColor(d: Design) {
  return getMaterial(d)?.colors.find((c) => c.id === d.color)
}

/** Mensaje si falta algo en la sección, o null si está completa. */
export function validateSection(id: SectionId | "entrega", d: Design): string | null {
  switch (id) {
    case "tipo":
      return d.tipo ? null : "Elige texana o sombrero."
    case "material": {
      const m = getMaterial(d)
      if (!m) return "Elige un material."
      return m.custom && !d.materialOtro?.trim() ? "Describe el material que buscas." : null
    }
    case "color":
      return getMaterial(d)?.custom || d.color ? null : "Elige un color."
    case "horma":
      if (!d.horma) return "Elige una horma."
      return d.horma === "personalizada" && !d.hormaNota?.trim() ? "Describe la horma que quieres." : null
    case "ala":
      return d.ala === "personalizada" && !d.alaNota?.trim() ? "Describe el ala que quieres." : null
    case "toquilla":
      if (!d.toquilla) return "Elige una toquilla."
      return d.toquilla === "biplay" && !d.biplayColor?.trim() ? "Indica el color del biplay." : null
    case "letras":
      return d.letras?.trim() && !d.letrasColor ? "Elige el color de las letras." : null
    case "talla":
      if (!d.tallaSistema) return "Indica tu talla o elige “No sé mi talla”."
      return d.tallaSistema !== "nose" && !d.talla?.trim() ? "Escribe tu talla." : null
    case "entrega":
      if (!d.entrega) return "Elige cómo quieres recibirlo."
      if (!d.nombre?.trim()) return "Escribe tu nombre."
      if (!d.ciudad?.trim()) return "Escribe tu ciudad."
      return null
    default:
      return null
  }
}

/** Primera sección con algo pendiente. */
export function firstInvalid(d: Design): { id: SectionId; msg: string } | null {
  for (const id of visibleSections(d)) {
    const msg = validateSection(id, d)
    if (msg) return { id, msg }
  }
  return null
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

/* ---------- Ficha y mensaje ---------- */

export type Spec = { label: string; value: string }

/** Ficha del diseño: la usan el mensaje de WhatsApp y la imagen. */
export function designSpecs(d: Design): Spec[] {
  const m = getMaterial(d)
  const color = getColor(d)
  const horma = hormas.find((h) => h.id === d.horma)
  const toq = toquillas.find((t) => t.id === d.toquilla)
  const pluma = plumas.find((p) => p.id === d.pluma)
  const talla = tallaSistemas.find((t) => t.id === d.tallaSistema)
  const brillo = brillos.find((b) => b.id === d.brillo)
  const out: Spec[] = []
  const add = (label: string, value?: string | false | null) => {
    if (value) out.push({ label, value })
  }

  add("Material", m?.custom ? `Otro: ${d.materialOtro ?? ""}` : m?.label)
  add("Color", color?.label)
  add("Horma", horma && `${horma.label}${d.horma === "personalizada" && d.hormaNota ? ` (${d.hormaNota})` : ""}`)
  add("Ala", d.ala === "personalizada" ? `Personalizada${d.alaNota ? ` (${d.alaNota})` : ""}` : "Según la horma")
  add("Toquilla", toq && `${toq.label}${d.toquilla === "biplay" && d.biplayColor ? ` (${d.biplayColor})` : ""}`)
  if (toq?.allowsExtras) {
    add("Brillos", brillo?.label)
    add("Letras", d.letras?.trim() && `${d.letras.trim().toUpperCase()} (${d.letrasColor ?? "plateado"})`)
  }
  add("Pluma", pluma && `${pluma.label}${d.pluma !== "ninguna" && d.plumaColor ? ` (${d.plumaColor})` : ""}`)
  grabadoPosiciones.forEach((p) =>
    add(`Grabado ${p.label.toLowerCase()}`, d.grabado[p.id]?.trim() && `"${d.grabado[p.id]!.trim()}"`),
  )
  if (d.grabadoWhatsapp) add("Grabado", "Diseño propio, lo mando por aquí")
  add("Tafilete", d.tafilete?.trim() && `"${d.tafilete.trim()}"`)
  add("Talla", d.tallaSistema === "nose" ? "No sé mi talla" : d.talla && `${d.talla} (${talla?.label ?? ""})`)
  return out
}

/** Título corto del diseño, p. ej. "Texana · Lana". */
export function designTitle(d: Design): string {
  const tipo = hatTypes.find((t) => t.id === d.tipo)
  const m = getMaterial(d)
  return [tipo?.label, m?.custom ? "Material especial" : m?.label].filter(Boolean).join(" · ")
}

export function buildMessage(d: Design, link?: string, conImagen = false): string {
  const m = getMaterial(d)
  const tipo = hatTypes.find((t) => t.id === d.tipo)
  const entrega = entregas.find((e) => e.id === d.entrega)
  const extras = costExtras(d)

  const lines: string[] = ["Hola Mohoveri, quiero cotizar este sombrero:", "", `*${designTitle(d).toUpperCase()}*`]
  designSpecs(d).forEach((s) => lines.push(`• ${s.label}: ${s.value}`))

  if (extras.length) {
    lines.push("", "*Extras*")
    extras.forEach((e) => lines.push(`• ${e.label}: ${e.cost}`))
  }

  lines.push("")
  if (m) lines.push(`*Anticipo:* $${m.deposit.toLocaleString("es-MX")} MXN`)
  if (tipo) lines.push(`*Tiempo de elaboración:* ${tipo.leadTime}`)
  if (entrega) lines.push(`*Entrega:* ${entrega.label}`)

  const datos = [
    d.nombre?.trim() && `*Nombre:* ${d.nombre.trim()}`,
    d.ciudad?.trim() && `*Ciudad:* ${d.ciudad.trim()}`,
    d.notas?.trim() && `*Notas:* ${d.notas.trim()}`,
  ].filter(Boolean) as string[]
  if (datos.length) lines.push("", ...datos)

  lines.push("", "_Acepto la política de no cambios ni devoluciones en productos personalizados._")
  if (conImagen) lines.push("", "Te adjunto la imagen de mi diseño.")
  if (link) lines.push("", "Ver mi diseño en 3D:", link)
  return lines.join("\n")
}
