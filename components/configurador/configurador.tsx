"use client"

import { useCallback, useEffect, useRef, useState, type InputHTMLAttributes, type ReactNode } from "react"
import dynamic from "next/dynamic"
import Link from "next/link"
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Instagram,
  Mail,
  Menu,
  MessageCircle,
  Share,
  Download,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { composeDesignCard } from "@/lib/design-card"
import { site, whatsappUrl } from "@/lib/site"
import {
  alas,
  brillos,
  buildMessage,
  costExtras,
  designTitle,
  decodeDesign,
  defaultDesign,
  encodeDesign,
  entregas,
  entregaStock,
  firstInvalid,
  getColor,
  getMaterial,
  grabadoPosiciones,
  hatTypes,
  hormas,
  LETRAS_MAX,
  letrasColores,
  materials,
  plumas,
  politicaPersonalizados,
  sectionLabels,
  tallaReels,
  tallaSistemas,
  toquillas,
  validateSection,
  visibleSections,
  type Design,
  type GrabadoPos,
  type SectionId,
} from "@/lib/configurador"

const Hat3D = dynamic(() => import("./hat-3d"), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 flex items-center justify-center text-sm text-olive/50">Cargando sombrero…</div>
  ),
})

/* ---------- controles ---------- */

function Pill({
  selected,
  onClick,
  children,
  sub,
}: {
  selected: boolean
  onClick: () => void
  children: ReactNode
  sub?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        "shrink-0 rounded-full border px-4 py-2 text-sm transition-colors text-left",
        selected ? "bg-olive border-olive text-cream" : "bg-white border-olive/15 text-olive hover:border-olive/50",
      )}
    >
      <span className="block leading-tight whitespace-nowrap">{children}</span>
      {sub && (
        <span className={cn("block text-[11px] leading-tight whitespace-nowrap", selected ? "text-cream/70" : "text-olive/50")}>
          {sub}
        </span>
      )}
    </button>
  )
}

type Swatch = { id: string; label: string; hex: string }

function Swatches({
  items,
  value,
  onChange,
  allowNone,
}: {
  items: readonly Swatch[]
  value?: string
  onChange: (id: string | undefined) => void
  allowNone?: string
}) {
  const [hover, setHover] = useState<string | null>(null)
  const selectedLabel = value ? items.find((i) => i.id === value)?.label : allowNone
  return (
    <div className="flex flex-col items-center">
      <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
        {allowNone && (
          <button
            type="button"
            title={allowNone}
            aria-label={allowNone}
            aria-pressed={!value}
            onMouseEnter={() => setHover(allowNone)}
            onMouseLeave={() => setHover(null)}
            onClick={() => onChange(undefined)}
            className={cn(
              "relative w-9 h-9 rounded-full border border-olive/20 bg-white transition-transform hover:scale-110",
              !value && "ring-2 ring-olive ring-offset-2",
            )}
          >
            <span className="absolute left-1/2 top-1/2 w-7 h-px bg-olive/50 -translate-x-1/2 -translate-y-1/2 rotate-45" />
          </button>
        )}
        {items.map((c) => (
          <button
            key={c.id}
            type="button"
            title={c.label}
            aria-label={c.label}
            aria-pressed={value === c.id}
            onMouseEnter={() => setHover(c.label)}
            onMouseLeave={() => setHover(null)}
            onClick={() => onChange(c.id)}
            className={cn(
              "w-9 h-9 rounded-full border border-black/10 transition-transform hover:scale-110",
              value === c.id && "ring-2 ring-olive ring-offset-2",
            )}
            style={{ background: c.hex }}
          />
        ))}
      </div>
      <p className="mt-3 text-sm text-olive/70 h-5">{hover ?? selectedLabel}</p>
    </div>
  )
}

function TextField(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={cn(
        "h-11 w-full max-w-sm rounded-full border border-olive/20 bg-white px-5 text-sm text-olive placeholder:text-olive/40 focus:outline-none focus:ring-2 focus:ring-warmBrown",
        props.className,
      )}
    />
  )
}

function Row({ children }: { children: ReactNode }) {
  return <div className="flex gap-2 overflow-x-auto pb-1 px-1 sm:flex-wrap sm:justify-center">{children}</div>
}

/* ---------- componente ---------- */

export function Configurador() {
  const [design, setDesign] = useState<Design>(defaultDesign)
  const [sectionId, setSectionId] = useState<SectionId>("tipo")
  const [collapsed, setCollapsed] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [summaryOpen, setSummaryOpen] = useState(false)
  const [accepted, setAccepted] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [sendError, setSendError] = useState<string | null>(null)
  const [grabadoPos, setGrabadoPos] = useState<GrabadoPos>("fi")
  const [ready, setReady] = useState(false)
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const captureRef = useRef<((visible?: HTMLCanvasElement | null) => string | null) | null>(null)
  const [card, setCard] = useState<{ url: string; blob: Blob } | null>(null)

  const sections = visibleSections(design)
  const index = Math.max(0, sections.indexOf(sectionId))
  const current = sections[index]

  const showToast = (msg: string) => {
    setToast(msg)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(null), 3200)
  }

  // Restaurar desde la URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const d = params.get("d")
    if (d) {
      const parsed = decodeDesign(d)
      if (parsed) setDesign({ ...defaultDesign, ...parsed })
    }
    const s = params.get("s") as SectionId | null
    if (s && s in sectionLabels) setSectionId(s)
    setReady(true)
  }, [])

  // Guardar en la URL
  useEffect(() => {
    if (!ready) return
    const url = new URL(window.location.href)
    url.searchParams.set("d", encodeDesign(design))
    url.searchParams.set("s", current)
    url.searchParams.delete("p")
    window.history.replaceState(null, "", url)
  }, [design, current, ready])

  const update = (patch: Partial<Design>) => setDesign((d) => ({ ...d, ...patch }))

  const go = useCallback(
    (delta: number) => {
      setSectionId(sections[Math.min(sections.length - 1, Math.max(0, index + delta))])
    },
    [sections, index],
  )

  // Flechas del teclado
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName
      if (summaryOpen || tag === "INPUT" || tag === "TEXTAREA") return
      if (e.key === "ArrowRight") go(1)
      if (e.key === "ArrowLeft") go(-1)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [go, summaryOpen])

  const shareLink = () => {
    const url = new URL(window.location.href)
    url.searchParams.set("d", encodeDesign(design))
    url.searchParams.delete("s")
    return url.toString()
  }

  const share = async () => {
    const link = shareLink()
    try {
      if (navigator.share) await navigator.share({ title: "Mi sombrero Mohoveri", url: link })
      else {
        await navigator.clipboard.writeText(link)
        showToast("Link copiado")
      }
    } catch {
      /* el usuario canceló */
    }
  }

  const openSummary = () => {
    const bad = firstInvalid(design)
    if (bad) {
      setSectionId(bad.id)
      setCollapsed(false)
      showToast(bad.msg)
      return
    }
    setSendError(null)
    setSummaryOpen(true)
  }

  /** Render del sombrero + ficha, para adjuntar en WhatsApp. */
  const makeCard = async () => {
    // Vista 3/4 frontal; si no se puede (p. ej. el visor aún no está listo), se usa la vista actual.
    // El canvas usa preserveDrawingBuffer, así que se puede leer tal cual.
    const visible = [...document.querySelectorAll<HTMLCanvasElement>("main canvas")].sort((a, b) => b.width - a.width)[0]
    const shot = captureRef.current?.(visible) ?? visible?.toDataURL("image/png")
    if (!shot) return
    try {
      const blob = await composeDesignCard(design, shot)
      setCard((old) => {
        if (old) URL.revokeObjectURL(old.url)
        return { blob, url: URL.createObjectURL(blob) }
      })
    } catch {
      setCard(null)
    }
  }

  // Se genera después de abrir el resumen: así el visor ya terminó de renderizar.
  useEffect(() => {
    if (!summaryOpen) return
    const id = requestAnimationFrame(() => void makeCard())
    return () => cancelAnimationFrame(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [summaryOpen])

  const cardFileName = () =>
    `mohoveri-${designTitle(design).toLowerCase().normalize("NFD").replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "")}.jpg`

  /** En celular abre el menú de compartir (Guardar imagen); en compu la descarga. */
  const canShareFiles = () => {
    if (!card || typeof navigator === "undefined" || !navigator.canShare) return false
    return navigator.canShare({ files: [new File([card.blob], cardFileName(), { type: "image/jpeg" })] })
  }

  const downloadCard = () => {
    if (!card) return
    const a = document.createElement("a")
    a.href = card.url
    a.download = cardFileName()
    a.click()
  }

  const saveCard = async () => {
    if (!card) return
    if (canShareFiles()) {
      try {
        await navigator.share({ files: [new File([card.blob], cardFileName(), { type: "image/jpeg" })] })
      } catch {
        /* cancelado */
      }
    } else downloadCard()
  }

  const material = getMaterial(design)
  const tipo = hatTypes.find((t) => t.id === design.tipo)
  const toquilla = toquillas.find((t) => t.id === design.toquilla)

  /* ---------- opciones por sección ---------- */

  const renderOptions = () => {
    switch (current) {
      case "tipo":
        return (
          <Row>
            {hatTypes.map((t) => (
              <Pill
                key={t.id}
                selected={design.tipo === t.id}
                sub={`Entrega ${t.leadTime}`}
                onClick={() => {
                  if (design.tipo === t.id) return
                  const m = materials.find((x) => x.type === t.id)!
                  update({ tipo: t.id, material: m.id, color: m.colors[0]?.id, materialOtro: undefined })
                }}
              >
                {t.label}
              </Pill>
            ))}
          </Row>
        )

      case "material":
        return (
          <div className="space-y-3">
            <Row>
              {materials
                .filter((m) => m.type === design.tipo)
                .map((m) => (
                  <Pill
                    key={m.id}
                    selected={design.material === m.id}
                    sub={m.custom ? "Lo buscamos" : `Anticipo $${m.deposit.toLocaleString("es-MX")}`}
                    onClick={() =>
                      update({
                        material: m.id,
                        color: m.colors.find((c) => c.id === design.color)?.id ?? m.colors[0]?.id,
                      })
                    }
                  >
                    {m.label}
                  </Pill>
                ))}
            </Row>
            {material?.custom && (
              <div className="flex justify-center">
                <TextField
                  value={design.materialOtro ?? ""}
                  onChange={(e) => update({ materialOtro: e.target.value })}
                  placeholder="¿Qué material buscas?"
                />
              </div>
            )}
          </div>
        )

      case "color":
        return (
          <Swatches items={material?.colors ?? []} value={design.color} onChange={(id) => id && update({ color: id })} />
        )

      case "horma":
        return (
          <div className="space-y-3">
            <Row>
              {hormas.map((h) => (
                <Pill key={h.id} selected={design.horma === h.id} onClick={() => update({ horma: h.id })}>
                  {h.label}
                </Pill>
              ))}
            </Row>
            {design.horma === "personalizada" && (
              <div className="flex justify-center">
                <TextField
                  value={design.hormaNota ?? ""}
                  onChange={(e) => update({ hormaNota: e.target.value })}
                  placeholder="Describe la horma: copa, altura, referencia…"
                />
              </div>
            )}
          </div>
        )

      case "ala":
        return (
          <div className="space-y-3">
            <Row>
              {alas.map((a) => (
                <Pill key={a.id} selected={design.ala === a.id} sub={a.description} onClick={() => update({ ala: a.id })}>
                  {a.label}
                </Pill>
              ))}
            </Row>
            {design.ala === "personalizada" && (
              <div className="flex justify-center">
                <TextField
                  value={design.alaNota ?? ""}
                  onChange={(e) => update({ alaNota: e.target.value })}
                  placeholder="Ej. 10 cm, más plana, más curva…"
                />
              </div>
            )}
          </div>
        )

      case "toquilla":
        return (
          <div className="space-y-3">
            <Row>
              {toquillas.map((t) => (
                <Pill key={t.id} selected={design.toquilla === t.id} sub={t.cost} onClick={() => update({ toquilla: t.id })}>
                  {t.label}
                </Pill>
              ))}
            </Row>
            {design.toquilla === "biplay" && (
              <div className="flex justify-center">
                <TextField
                  value={design.biplayColor ?? ""}
                  onChange={(e) => update({ biplayColor: e.target.value })}
                  placeholder="Color del biplay, ej. negro con café"
                />
              </div>
            )}
          </div>
        )

      case "brillos":
        return (
          <Swatches items={brillos} value={design.brillo} onChange={(id) => update({ brillo: id })} allowNone="Sin brillos" />
        )

      case "letras":
        return (
          <div className="flex flex-col items-center gap-4">
            <TextField
              value={design.letras ?? ""}
              maxLength={LETRAS_MAX}
              onChange={(e) => update({ letras: e.target.value.toUpperCase() })}
              placeholder={`Hasta ${LETRAS_MAX} letras (opcional)`}
              className="text-center tracking-[0.3em] uppercase"
            />
            {design.letras?.trim() && (
              <Swatches
                items={letrasColores}
                value={design.letrasColor}
                onChange={(id) => update({ letrasColor: id as Design["letrasColor"] })}
              />
            )}
          </div>
        )

      case "pluma":
        return (
          <div className="space-y-3">
            <Row>
              {plumas.map((p) => (
                <Pill
                  key={p.id}
                  selected={design.pluma === p.id}
                  sub={p.description || undefined}
                  onClick={() => update({ pluma: p.id })}
                >
                  {p.label}
                </Pill>
              ))}
            </Row>
            {design.pluma !== "ninguna" && (
              <div className="flex justify-center">
                <TextField
                  value={design.plumaColor ?? ""}
                  onChange={(e) => update({ plumaColor: e.target.value })}
                  placeholder="Color o estilo preferido (opcional)"
                />
              </div>
            )}
          </div>
        )

      case "grabado": {
        const pos = grabadoPosiciones.find((p) => p.id === grabadoPos)!
        return (
          <div className="space-y-3">
            <Row>
              {grabadoPosiciones.map((p) => (
                <Pill key={p.id} selected={grabadoPos === p.id} onClick={() => setGrabadoPos(p.id)}>
                  <span className="inline-flex items-center gap-1.5">
                    {design.grabado[p.id]?.trim() && <span className="w-1.5 h-1.5 rounded-full bg-warmBrown" />}
                    {p.label}
                  </span>
                </Pill>
              ))}
            </Row>
            <div className="flex flex-col items-center gap-2">
              <TextField
                value={design.grabado[grabadoPos] ?? ""}
                onChange={(e) => update({ grabado: { ...design.grabado, [grabadoPos]: e.target.value } })}
                placeholder={`${pos.label}: letras, números o símbolos`}
              />
              <label className="flex items-center gap-2 text-xs text-olive/70 cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!design.grabadoWhatsapp}
                  onChange={(e) => update({ grabadoWhatsapp: e.target.checked })}
                  className="accent-[#b78163]"
                />
                Quiero un grabado personalizado y lo explico por WhatsApp
              </label>
            </div>
          </div>
        )
      }

      case "tafilete": {
        const c = material?.tafileteCost
        return (
          <div className="flex flex-col items-center gap-2">
            <TextField
              value={design.tafilete ?? ""}
              onChange={(e) => update({ tafilete: e.target.value })}
              placeholder="Nombre o fecha dentro del sombrero (opcional)"
            />
            <p className="text-xs text-olive/60">
              {c == null
                ? "Costo a confirmar para este material."
                : c === 0
                  ? `Incluido en ${material?.label.toLowerCase()}.`
                  : `+$${c.toLocaleString("es-MX")} en ${material?.label.toLowerCase()}.`}
            </p>
          </div>
        )
      }

      case "talla": {
        const sys = tallaSistemas.find((t) => t.id === design.tallaSistema)
        return (
          <div className="space-y-3">
            <Row>
              {tallaSistemas.map((t) => (
                <Pill key={t.id} selected={design.tallaSistema === t.id} onClick={() => update({ tallaSistema: t.id })}>
                  {t.label}
                </Pill>
              ))}
            </Row>
            <div className="flex flex-col items-center gap-2">
              {sys && sys.id !== "nose" && (
                <TextField
                  value={design.talla ?? ""}
                  onChange={(e) => update({ talla: e.target.value })}
                  placeholder={`Tu talla (${sys.label}), ${sys.placeholder.toLowerCase()}`}
                  className="text-center"
                />
              )}
              {sys?.id === "nose" && <p className="text-sm text-olive/70">Te ayudamos a medirte por WhatsApp.</p>}
              <div className="flex flex-wrap justify-center gap-x-5 gap-y-1 text-xs">
                <a
                  href={tallaReels.medir}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-warmBrown hover:underline"
                >
                  <Instagram className="w-3.5 h-3.5" /> Cómo medir tu cabeza
                </a>
                <a
                  href={tallaReels.conversion}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-warmBrown hover:underline"
                >
                  <Instagram className="w-3.5 h-3.5" /> Talla MX a US
                </a>
              </div>
            </div>
          </div>
        )
      }
    }
  }

  /* ---------- resumen ---------- */

  const grabados = grabadoPosiciones.filter((p) => design.grabado[p.id]?.trim())
  const color = getColor(design)
  const summaryRows: [SectionId, string][] = [
    ["tipo", tipo?.label ?? "-"],
    ["material", material?.custom ? `Otro: ${design.materialOtro ?? ""}` : (material?.label ?? "-")],
    ...(color ? ([["color", color.label]] as [SectionId, string][]) : []),
    [
      "horma",
      `${hormas.find((h) => h.id === design.horma)?.label ?? "-"}${design.horma === "personalizada" ? ` (${design.hormaNota})` : ""}`,
    ],
    ["ala", design.ala === "personalizada" ? `Personalizada (${design.alaNota})` : "Según la horma"],
    ["toquilla", `${toquilla?.label ?? "-"}${design.toquilla === "biplay" ? ` (${design.biplayColor})` : ""}`],
    ...(toquilla?.allowsExtras && design.brillo
      ? ([["brillos", brillos.find((b) => b.id === design.brillo)?.label ?? ""]] as [SectionId, string][])
      : []),
    ...(toquilla?.allowsExtras && design.letras?.trim()
      ? ([["letras", `${design.letras} (${design.letrasColor})`]] as [SectionId, string][])
      : []),
    ["pluma", plumas.find((p) => p.id === design.pluma)?.label ?? "-"],
    [
      "grabado",
      grabados.length
        ? grabados.map((p) => `${p.label}: ${design.grabado[p.id]}`).join(" · ")
        : design.grabadoWhatsapp
          ? "Por WhatsApp"
          : "Sin grabado",
    ],
    ["tafilete", design.tafilete?.trim() || "Sin tafilete"],
    ["talla", design.tallaSistema === "nose" ? "Por definir" : `${design.talla ?? ""} ${design.tallaSistema?.toUpperCase() ?? ""}`],
  ]

  const send = (via: "whatsapp" | "email") => {
    const msg = validateSection("entrega", design)
    if (msg) {
      setSendError(msg)
      return
    }
    if (!accepted) {
      setSendError("Acepta la política para enviar tu diseño.")
      return
    }
    const text = buildMessage(design, shareLink(), !!card)
    if (via === "whatsapp") {
      // wa.me solo acepta texto: en compu bajamos la imagen para que la arrastren al chat.
      if (card && !canShareFiles()) downloadCard()
      window.open(whatsappUrl(text), "_blank", "noopener,noreferrer")
    } else
      window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(
        "Cotización de sombrero personalizado",
      )}&body=${encodeURIComponent(text)}`
  }

  const extras = costExtras(design)

  /* ---------- render ---------- */

  return (
    <div className="fixed inset-0 flex flex-col bg-[#f4f1ed] text-olive">
      {/* Visor */}
      <div className="relative flex-1 min-h-0">
        <Hat3D
          design={design}
          section={current}
          focus={current === "grabado" ? grabadoPos : undefined}
          captureRef={captureRef}
        />

        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-4 sm:p-6">
          <div className="pointer-events-auto flex items-start gap-3">
            <Link
              href="/"
              aria-label="Salir del personalizador"
              className="mt-0.5 w-9 h-9 shrink-0 rounded-full bg-white/80 backdrop-blur flex items-center justify-center hover:bg-white"
            >
              <X className="w-4 h-4" />
            </Link>
            <div>
              <p className="text-sm sm:text-base">
                {tipo?.label}
                {material ? ` · ${material.custom ? "Otro material" : material.label}` : ""} · By You
              </p>
              <p className="text-sm text-olive/60">
                Anticipo ${(material?.deposit ?? 0).toLocaleString("es-MX")} · Entrega {tipo?.leadTime}
              </p>
            </div>
          </div>
          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              onClick={share}
              aria-label="Compartir diseño"
              className="w-10 h-10 rounded-full bg-white/80 backdrop-blur border border-olive/10 flex items-center justify-center hover:bg-white"
            >
              <Share className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={openSummary}
              className="h-10 rounded-full bg-olive text-cream px-6 text-sm font-medium hover:bg-olive/90"
            >
              Listo
            </button>
          </div>
        </div>

        <p className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 text-[11px] text-olive/40 whitespace-nowrap">
          Arrastra para girar · ilustración de referencia
        </p>

        {toast && (
          <div
            role="status"
            className="absolute bottom-10 left-1/2 -translate-x-1/2 rounded-full bg-olive text-cream text-sm px-5 py-2.5 shadow-lg animate-fade-in whitespace-nowrap"
          >
            {toast}
          </div>
        )}
      </div>

      {/* Barra inferior */}
      <div className="relative bg-white border-t border-olive/10 px-4 sm:px-8 pt-3 pb-4">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? "Mostrar opciones" : "Ocultar opciones"}
            className="w-10 h-10 shrink-0 rounded-full border border-olive/15 flex items-center justify-center hover:bg-sand/50"
          >
            {collapsed ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          <div className="flex items-center gap-1 sm:gap-8">
            <button
              type="button"
              onClick={() => go(-1)}
              disabled={index === 0}
              aria-label="Sección anterior"
              className="p-2 disabled:opacity-25"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <p className="min-w-[9rem] sm:min-w-[13rem] text-center text-base sm:text-lg">
              {sectionLabels[current]}{" "}
              <span className="text-olive/45">
                {index + 1}/{sections.length}
              </span>
            </p>
            <button
              type="button"
              onClick={() => (index === sections.length - 1 ? openSummary() : go(1))}
              aria-label={index === sections.length - 1 ? "Ver resumen" : "Siguiente sección"}
              className="p-2"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Menú de secciones"
              className="h-10 rounded-full border border-olive/15 px-3 sm:px-4 text-sm inline-flex items-center gap-2 hover:bg-sand/50"
            >
              <Menu className="w-4 h-4" />
              <span className="hidden sm:inline">Menú</span>
            </button>
            {menuOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                <ul className="absolute right-0 bottom-12 z-20 w-60 max-h-[60vh] overflow-y-auto rounded-2xl bg-white shadow-2xl border border-olive/10 py-2">
                  {sections.map((s, i) => (
                    <li key={s}>
                      <button
                        type="button"
                        onClick={() => {
                          setSectionId(s)
                          setMenuOpen(false)
                          setCollapsed(false)
                        }}
                        className={cn(
                          "w-full flex justify-between px-4 py-2.5 text-sm text-left hover:bg-sand/50",
                          s === current && "font-semibold",
                        )}
                      >
                        {sectionLabels[s]}
                        <span className="text-olive/40">{i + 1}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>

        {!collapsed && (
          <div key={current} className="mt-4 min-h-[5.5rem] max-w-5xl mx-auto animate-fade-in">
            {renderOptions()}
          </div>
        )}
      </div>

      {/* Resumen ("Listo") */}
      {summaryOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-olive/30 backdrop-blur-[2px]" onClick={() => setSummaryOpen(false)} />
          <aside className="relative w-full sm:w-[460px] h-full bg-white overflow-y-auto shadow-2xl animate-fade-in-right">
            <div className="sticky top-0 z-10 bg-white/95 backdrop-blur flex items-center justify-between px-6 py-4 border-b border-olive/10">
              <h2 className="font-serif text-2xl">Tu diseño</h2>
              <button
                type="button"
                onClick={() => setSummaryOpen(false)}
                aria-label="Seguir editando"
                className="w-9 h-9 rounded-full hover:bg-sand/60 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-8">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-olive text-cream p-4">
                  <p className="text-xs text-cream/70">Anticipo</p>
                  <p className="font-serif text-3xl">${(material?.deposit ?? 0).toLocaleString("es-MX")}</p>
                </div>
                <div className="rounded-2xl bg-sand p-4">
                  <p className="text-xs text-olive/60">Entrega</p>
                  <p className="font-serif text-3xl">{tipo?.leadTime}</p>
                </div>
                <p className="col-span-2 text-xs text-olive/50">
                  El precio final se confirma con tu cotización. {entregaStock}
                </p>
              </div>

              <dl className="divide-y divide-olive/10 text-sm">
                {summaryRows.map(([id, v]) => (
                  <div key={id} className="flex justify-between gap-4 py-2.5">
                    <dt className="text-olive/55 shrink-0">{sectionLabels[id]}</dt>
                    <dd className="text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setSectionId(id)
                          setSummaryOpen(false)
                          setCollapsed(false)
                        }}
                        className="hover:text-warmBrown hover:underline text-right"
                      >
                        {v}
                      </button>
                    </dd>
                  </div>
                ))}
              </dl>

              {extras.length > 0 && (
                <div>
                  <h3 className="font-serif text-lg mb-2">Extras con costo</h3>
                  <ul className="text-sm divide-y divide-olive/10">
                    {extras.map((x) => (
                      <li key={x.label} className="flex justify-between py-2">
                        <span>{x.label}</span>
                        <span className="text-warmBrown font-medium">{x.cost}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div>
                <h3 className="font-serif text-lg mb-3">¿Cómo lo quieres recibir?</h3>
                <div className="flex flex-wrap gap-2">
                  {entregas.map((e) => (
                    <Pill
                      key={e.id}
                      selected={design.entrega === e.id}
                      onClick={() => {
                        update({ entrega: e.id })
                        setSendError(null)
                      }}
                    >
                      {e.label}
                    </Pill>
                  ))}
                </div>
                {design.entrega && (
                  <p className="text-xs text-olive/55 mt-2">{entregas.find((e) => e.id === design.entrega)?.description}</p>
                )}
              </div>

              <div className="space-y-3">
                <h3 className="font-serif text-lg">Tus datos</h3>
                <TextField
                  value={design.nombre ?? ""}
                  onChange={(e) => update({ nombre: e.target.value })}
                  placeholder="Nombre"
                  autoComplete="name"
                  className="max-w-none"
                />
                <TextField
                  value={design.ciudad ?? ""}
                  onChange={(e) => update({ ciudad: e.target.value })}
                  placeholder="Ciudad"
                  autoComplete="address-level2"
                  className="max-w-none"
                />
                <textarea
                  value={design.notas ?? ""}
                  onChange={(e) => update({ notas: e.target.value })}
                  placeholder="Notas: fecha en que lo necesitas, ocasión… (opcional)"
                  rows={3}
                  className="w-full rounded-2xl border border-olive/20 px-5 py-3 text-sm placeholder:text-olive/40 focus:outline-none focus:ring-2 focus:ring-warmBrown"
                />
              </div>

              <label className="flex items-start gap-3 cursor-pointer rounded-2xl bg-sand/60 p-4">
                <input
                  type="checkbox"
                  checked={accepted}
                  onChange={(e) => {
                    setAccepted(e.target.checked)
                    setSendError(null)
                  }}
                  className="mt-0.5 w-4 h-4 accent-[#b78163]"
                />
                <span className="text-sm">
                  Entiendo que {politicaPersonalizados.charAt(0).toLowerCase() + politicaPersonalizados.slice(1)}
                </span>
              </label>

              {sendError && (
                <p role="alert" className="text-sm text-red-700 bg-red-50 rounded-xl px-4 py-3">
                  {sendError}
                </p>
              )}

              {card && (
                <div className="rounded-2xl border border-olive/10 overflow-hidden">
                  <img src={card.url} alt={`Imagen de tu diseño: ${designTitle(design)}`} className="w-full" />
                  <div className="flex items-center justify-between gap-3 px-4 py-3 bg-sand/40">
                    <p className="text-xs text-olive/60">Adjunta esta imagen en el chat de WhatsApp.</p>
                    <button
                      type="button"
                      onClick={saveCard}
                      className="shrink-0 inline-flex items-center gap-1.5 text-sm font-medium text-warmBrown hover:text-olive"
                    >
                      <Download className="w-4 h-4" />
                      Guardar imagen
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-2 pb-4">
                <button
                  type="button"
                  onClick={() => send("whatsapp")}
                  className="w-full h-12 rounded-full bg-warmBrown hover:bg-warmBrown/90 text-cream font-medium inline-flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-5 h-5" />
                  Enviar por WhatsApp
                </button>
                {site.email && (
                  <button
                    type="button"
                    onClick={() => send("email")}
                    className="w-full h-12 rounded-full border border-olive/20 font-medium inline-flex items-center justify-center gap-2 hover:bg-sand/50"
                  >
                    <Mail className="w-5 h-5" />
                    Enviar por correo
                  </button>
                )}
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  )
}
