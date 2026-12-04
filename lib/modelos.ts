/**
 * Modelos de ejemplo (sesión de fotos CR6). Cada modelo agrupa varias tomas del mismo sombrero.
 * Las fotos viven en /public/images/modelos/<material>-<numero>.webp
 * Los nombres de color son descriptivos; ajústalos aquí si el atelier usa otros.
 */

export type Categoria = "texana" | "gamuza" | "vinipiel" | "paja" | "palma" | "lona"

export const categorias: { id: Categoria; label: string; uso: "individual" | "hatbar" }[] = [
  { id: "texana", label: "Texanas", uso: "individual" },
  { id: "gamuza", label: "Gamuza", uso: "hatbar" },
  { id: "vinipiel", label: "Vini-piel", uso: "hatbar" },
  { id: "paja", label: "Paja", uso: "hatbar" },
  { id: "palma", label: "Palma fina", uso: "hatbar" },
  { id: "lona", label: "Lona", uso: "hatbar" },
]

export type Modelo = { id: string; categoria: Categoria; nombre: string; fotos: string[] }

const m = (categoria: Categoria, nombre: string, nums: string[]): Modelo => ({
  id: `${categoria}-${nums[0]}`,
  categoria,
  nombre,
  fotos: nums.map((n) => `/images/modelos/${categoria}-${n}.webp`),
})

export const modelos: Modelo[] = [
  m("texana", "Texana vino", ["0002", "0004", "0006", "0008"]),
  m("texana", "Texana blanca", ["0024", "0016", "0028"]),
  m("texana", "Texana negra", ["0047", "0043", "0044"]),
  m("texana", "Texana gris", ["0051", "0059", "0062"]),
  m("texana", "Texana blanca con toquilla", ["0068", "0065", "0076"]),
  m("texana", "Texana rosa", ["0078", "0079", "0080", "0081"]),

  m("gamuza", "Gamuza blanca", ["0203", "0208", "0209", "0211"]),
  m("gamuza", "Gamuza camel", ["0215", "0213", "0217", "0219", "0220", "0225"]),
  m("gamuza", "Gamuza cognac ala ancha", ["0237", "0238", "0241"]),
  m("gamuza", "Gamuza gris Oxford", ["0251", "0248", "0253"]),
  m("gamuza", "Gamuza chocolate", ["0256", "0259", "0261", "0264", "0267"]),
  m("gamuza", "Gamuza negra ala plana", ["0270", "0272", "0274"]),
  m("gamuza", "Gamuza hueso ala ancha", ["0277", "0279", "0281", "0283", "0284"]),

  m("vinipiel", "Vini-piel gris", ["0139", "0141", "0142"]),
  m("vinipiel", "Vini-piel negra", ["0153", "0145", "0148", "0151", "0154", "0156"]),
  m("vinipiel", "Vini-piel negra clásica", ["0158", "0159", "0162", "0165", "0168"]),
  m("vinipiel", "Vini-piel miel", ["0170", "0174", "0179"]),
  m("vinipiel", "Vini-piel topo", ["0182", "0184", "0186"]),
  m("vinipiel", "Vini-piel cognac", ["0189", "0191", "0193"]),
  m("vinipiel", "Vini-piel gris topo", ["0196", "0198", "0201"]),

  m("paja", "Paja tejida", ["0084", "0087", "0090", "0093"]),
  m("palma", "Palma fina natural", ["0096", "0101", "0103"]),
  m("lona", "Lona natural", ["0105", "0107", "0108"]),
]
