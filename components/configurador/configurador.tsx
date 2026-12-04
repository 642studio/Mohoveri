"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { ArrowLeft, ArrowRight, Check, Instagram, Link2, Mail, MessageCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import { site, whatsappUrl } from "@/lib/site"
import {
  alas,
  brillos,
  buildMessage,
  costExtras,
  decodeDesign,
  emptyDesign,
  encodeDesign,
  entregas,
  entregaStock,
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
  steps,
  tallaReels,
  tallaSistemas,
  toquillas,
  validateStep,
  type Design,
} from "@/lib/configurador"
import { HatPreview } from "./hat-preview"

/* ---------- piezas de UI ---------- */

function OptionCard({
  selected,
  onClick,
  title,
  description,
  badge,
  visual,
}: {
  selected: boolean
  onClick: () => void
  title: string
  description?: string
  badge?: string
  visual?: ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        "relative text-left rounded-2xl border-2 bg-white p-4 transition-all hover:border-warmBrown/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warmBrown",
        selected ? "border-warmBrown shadow-lg" : "border-olive/10",
      )}
    >
      {selected && (
        <span className="absolute top-3 right-3 w-6 h-6 rounded-full bg-warmBrown text-cream flex items-center justify-center">
          <Check className="w-4 h-4" />
        </span>
      )}
      {visual && <div className="mb-3">{visual}</div>}
      <p className="font-serif text-lg text-olive pr-8">{title}</p>
      {description && <p className="text-sm text-olive/65 mt-1">{description}</p>}
      {badge && (
        <span className="inline-block mt-2 text-xs font-medium text-warmBrown bg-warmBrown/10 rounded-full px-2.5 py-1">
          {badge}
        </span>
      )}
    </button>
  )
}

function Swatch({
  hex,
  label,
  selected,
  onClick,
}: {
  hex: string
  label: string
  selected: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        "flex items-center gap-2 rounded-full border-2 bg-white pl-1.5 pr-4 py-1.5 text-sm text-olive transition-all hover:border-warmBrown/60",
        selected ? "border-warmBrown shadow" : "border-olive/10",
      )}
    >
      <span className="w-7 h-7 rounded-full border border-black/10" style={{ background: hex }} />
      {label}
    </button>
  )
}

function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: ReactNode }) {
  return (
    <div className="space-y-2">
      <Label className="text-olive font-serif text-base">{label}</Label>
      {children}
      {hint && <p className="text-xs text-olive/60">{hint}</p>}
    </div>
  )
}

function SectionTitle({ children }: { children: ReactNode }) {
  return <h3 className="font-serif text-xl text-olive mt-8 mb-4 first:mt-0">{children}</h3>
}

const inputCls = "bg-white border-olive/20 h-12"

/* ---------- componente principal ---------- */

export function Configurador() {
  const [design, setDesign] = useState<Design>(emptyDesign)
  const [step, setStep] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [accepted, setAccepted] = useState(false)
  const [copied, setCopied] = useState(false)
  const [ready, setReady] = useState(false)
  const topRef = useRef<HTMLDivElement>(null)

  // Restaurar desde la URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const d = params.get("d")
    if (d) {
      const parsed = decodeDesign(d)
      if (parsed) {
        setDesign(parsed)
        const p = Number.parseInt(params.get("p") ?? "0")
        // Solo saltar hasta el primer paso incompleto
        let max = 0
        while (max < steps.length - 1 && !validateStep(max, parsed)) max++
        setStep(Math.min(Number.isFinite(p) ? p : 0, max))
      }
    }
    setReady(true)
  }, [])

  // Guardar en la URL
  useEffect(() => {
    if (!ready) return
    const url = new URL(window.location.href)
    url.searchParams.set("d", encodeDesign(design))
    url.searchParams.set("p", String(step))
    window.history.replaceState(null, "", url)
  }, [design, step, ready])

  const update = (patch: Partial<Design>) => {
    setDesign((d) => ({ ...d, ...patch }))
    setError(null)
  }

  const goTo = (i: number) => {
    setStep(i)
    setError(null)
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  const next = () => {
    const msg = validateStep(step, design)
    if (msg) {
      setError(msg)
      return
    }
    goTo(Math.min(step + 1, steps.length - 1))
  }

  const canReach = (i: number) => {
    for (let k = 0; k < i; k++) if (validateStep(k, design)) return false
    return true
  }

  const shareLink = () => {
    const url = new URL(window.location.href)
    url.searchParams.set("d", encodeDesign(design))
    url.searchParams.delete("p")
    return url.toString()
  }

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareLink())
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt("Copia este link:", shareLink())
    }
  }

  const material = getMaterial(design)
  const tipo = hatTypes.find((t) => t.id === design.tipo)
  const toquilla = toquillas.find((t) => t.id === design.toquilla)
  const progress = ((step + 1) / steps.length) * 100

  /* ---------- pasos ---------- */

  const renderStep = () => {
    switch (steps[step].id) {
      case "tipo":
        return (
          <>
          <p className="text-sm text-olive/70 mb-4">
            ¿Buscas inspiración?{" "}
            <a href="/modelos" className="underline hover:text-warmBrown">
              Mira algunos de nuestros modelos
            </a>
            .
          </p>
          <div className="grid sm:grid-cols-2 gap-4">
            {hatTypes.map((t) => (
              <OptionCard
                key={t.id}
                selected={design.tipo === t.id}
                onClick={() =>
                  design.tipo !== t.id && update({ tipo: t.id, material: undefined, color: undefined, materialOtro: undefined })
                }
                title={t.label}
                description={t.description}
                badge={`Entrega en ${t.leadTime}`}
                visual={
                  <HatPreview
                    design={{ ...emptyDesign, tipo: t.id, horma: "yori", toquilla: "lana" }}
                    className="w-full h-32 bg-sand/60 rounded-xl"
                  />
                }
              />
            ))}
          </div>
          </>
        )

      case "material": {
        const list = materials.filter((m) => m.type === design.tipo)
        return (
          <>
            <SectionTitle>Material</SectionTitle>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {list.map((m) => (
                <OptionCard
                  key={m.id}
                  selected={design.material === m.id}
                  onClick={() => design.material !== m.id && update({ material: m.id, color: undefined })}
                  title={m.label}
                  description={m.description}
                  badge={m.custom ? "Lo buscamos" : `Anticipo $${m.deposit.toLocaleString("es-MX")}`}
                />
              ))}
            </div>
            {design.tipo === "sombrero" && (
              <p className="text-xs text-olive/60 mt-3">
                En papel japonés, el grado y el tejido (1x1, 2x2) indican la finura. Si tienes dudas, te asesoramos por
                WhatsApp.
              </p>
            )}

            {material?.custom && (
              <div className="mt-6">
                <Field label="¿Qué material buscas?">
                  <Textarea
                    value={design.materialOtro ?? ""}
                    onChange={(e) => update({ materialOtro: e.target.value })}
                    placeholder="Describe el material, color o un sombrero de referencia."
                    className="bg-white border-olive/20"
                  />
                </Field>
              </div>
            )}

            {material && !material.custom && (
              <>
                <SectionTitle>Color</SectionTitle>
                <div className="flex flex-wrap gap-2">
                  {material.colors.map((c) => (
                    <Swatch
                      key={c.id}
                      hex={c.hex}
                      label={c.label}
                      selected={design.color === c.id}
                      onClick={() => update({ color: c.id })}
                    />
                  ))}
                </div>
                {material.colors.some((c) => c.example) && (
                  <p className="text-xs text-olive/60 mt-3">
                    Colores de referencia. Confirmamos la disponibilidad al cotizar.
                  </p>
                )}
              </>
            )}
          </>
        )
      }

      case "horma":
        return (
          <>
            <SectionTitle>Horma</SectionTitle>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
              {hormas.map((h) => (
                <OptionCard
                  key={h.id}
                  selected={design.horma === h.id}
                  onClick={() => update({ horma: h.id })}
                  title={h.label}
                  visual={
                    <HatPreview design={{ ...design, horma: h.id }} className="w-full h-24 bg-sand/60 rounded-xl" />
                  }
                />
              ))}
            </div>
            {design.horma === "personalizada" && (
              <div className="mt-4">
                <Field label="Describe la horma que quieres">
                  <Textarea
                    value={design.hormaNota ?? ""}
                    onChange={(e) => update({ hormaNota: e.target.value })}
                    placeholder="Forma de la copa, altura, referencia…"
                    className="bg-white border-olive/20"
                  />
                </Field>
              </div>
            )}

            <SectionTitle>Ala</SectionTitle>
            <div className="grid sm:grid-cols-2 gap-3">
              {alas.map((a) => (
                <OptionCard
                  key={a.id}
                  selected={design.ala === a.id}
                  onClick={() => update({ ala: a.id })}
                  title={a.label}
                  description={a.description}
                />
              ))}
            </div>
            {design.ala === "personalizada" && (
              <div className="mt-4">
                <Field label="Describe el ala">
                  <Input
                    value={design.alaNota ?? ""}
                    onChange={(e) => update({ alaNota: e.target.value })}
                    placeholder="Ej. 10 cm, más plana, más curva…"
                    className={inputCls}
                  />
                </Field>
              </div>
            )}
          </>
        )

      case "toquilla":
        return (
          <>
            <div className="grid sm:grid-cols-2 gap-3">
              {toquillas.map((t) => (
                <OptionCard
                  key={t.id}
                  selected={design.toquilla === t.id}
                  onClick={() => update({ toquilla: t.id })}
                  title={t.label}
                  description={t.description}
                  badge={t.cost}
                />
              ))}
            </div>

            {design.toquilla === "biplay" && (
              <div className="mt-6">
                <Field label="Color del biplay">
                  <Input
                    value={design.biplayColor ?? ""}
                    onChange={(e) => update({ biplayColor: e.target.value })}
                    placeholder="Ej. negro con café"
                    className={inputCls}
                  />
                </Field>
              </div>
            )}

            {toquilla?.allowsExtras && (
              <>
                <SectionTitle>Extras sin costo</SectionTitle>
                <Field label="Tira de brillos (opcional)">
                  <div className="flex flex-wrap gap-2">
                    <Swatch
                      hex="#ffffff"
                      label="Sin brillos"
                      selected={!design.brillo}
                      onClick={() => update({ brillo: undefined })}
                    />
                    {brillos.map((b) => (
                      <Swatch
                        key={b.id}
                        hex={b.hex}
                        label={b.label}
                        selected={design.brillo === b.id}
                        onClick={() => update({ brillo: b.id })}
                      />
                    ))}
                  </div>
                </Field>
                <div className="grid sm:grid-cols-2 gap-4 mt-6">
                  <Field label={`Letras (máximo ${LETRAS_MAX}, opcional)`}>
                    <Input
                      value={design.letras ?? ""}
                      maxLength={LETRAS_MAX}
                      onChange={(e) => update({ letras: e.target.value.toUpperCase() })}
                      placeholder="Ej. JMR"
                      className={cn(inputCls, "uppercase tracking-widest")}
                    />
                  </Field>
                  {design.letras?.trim() && (
                    <Field label="Color de las letras">
                      <div className="flex flex-wrap gap-2">
                        {letrasColores.map((c) => (
                          <Swatch
                            key={c.id}
                            hex={c.hex}
                            label={c.label}
                            selected={design.letrasColor === c.id}
                            onClick={() => update({ letrasColor: c.id })}
                          />
                        ))}
                      </div>
                    </Field>
                  )}
                </div>
              </>
            )}
          </>
        )

      case "plumas":
        return (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {plumas.map((p) => (
                <OptionCard
                  key={p.id}
                  selected={design.pluma === p.id}
                  onClick={() => update({ pluma: p.id })}
                  title={p.label}
                  description={p.description}
                  visual={
                    <HatPreview design={{ ...design, pluma: p.id }} className="w-full h-20 bg-sand/60 rounded-xl" />
                  }
                />
              ))}
            </div>
            {design.pluma !== "ninguna" && (
              <div className="mt-6">
                <Field label="Color o estilo de pluma (opcional)" hint="Te confirmamos las opciones disponibles.">
                  <Input
                    value={design.plumaColor ?? ""}
                    onChange={(e) => update({ plumaColor: e.target.value })}
                    placeholder="Ej. café natural"
                    className={inputCls}
                  />
                </Field>
              </div>
            )}
          </>
        )

      case "grabado": {
        const taf = material?.tafileteCost
        return (
          <>
            <SectionTitle>Grabado</SectionTitle>
            <p className="text-sm text-olive/70 mb-4">
              Letras, números o símbolos. Llena solo las posiciones que quieras grabar.
            </p>
            <div className="grid sm:grid-cols-2 gap-4">
              {grabadoPosiciones.map((p) => (
                <Field key={p.id} label={p.label}>
                  <Input
                    value={design.grabado[p.id] ?? ""}
                    onChange={(e) => update({ grabado: { ...design.grabado, [p.id]: e.target.value } })}
                    placeholder="Opcional"
                    className={inputCls}
                  />
                </Field>
              ))}
            </div>
            <label className="flex items-start gap-3 mt-5 cursor-pointer">
              <input
                type="checkbox"
                checked={!!design.grabadoWhatsapp}
                onChange={(e) => update({ grabadoWhatsapp: e.target.checked })}
                className="mt-1 w-4 h-4 accent-[#b78163]"
              />
              <span className="text-sm text-olive">Quiero un grabado personalizado y lo explico por WhatsApp.</span>
            </label>

            <SectionTitle>Tafilete</SectionTitle>
            <Field
              label="Nombre o fecha dentro del sombrero (opcional)"
              hint={
                taf == null
                  ? "Costo a confirmar para este material."
                  : taf === 0
                    ? `Incluido en ${material?.label.toLowerCase()}.`
                    : `+$${taf.toLocaleString("es-MX")} en ${material?.label.toLowerCase()}.`
              }
            >
              <Input
                value={design.tafilete ?? ""}
                onChange={(e) => update({ tafilete: e.target.value })}
                placeholder="Ej. Familia Ramírez · 2026"
                className={inputCls}
              />
            </Field>
          </>
        )
      }

      case "talla": {
        const sys = tallaSistemas.find((t) => t.id === design.tallaSistema)
        return (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {tallaSistemas.map((t) => (
                <OptionCard
                  key={t.id}
                  selected={design.tallaSistema === t.id}
                  onClick={() => update({ tallaSistema: t.id })}
                  title={t.label}
                />
              ))}
            </div>
            {sys && sys.id !== "nose" && (
              <div className="mt-6 max-w-xs">
                <Field label={`Tu talla (${sys.label})`}>
                  <Input
                    value={design.talla ?? ""}
                    onChange={(e) => update({ talla: e.target.value })}
                    placeholder={sys.placeholder}
                    className={inputCls}
                  />
                </Field>
              </div>
            )}
            {sys?.id === "nose" && (
              <p className="mt-6 text-sm text-olive/80">
                Sin problema: te ayudamos a medirte por WhatsApp antes de fabricar.
              </p>
            )}
            <div className="mt-8 grid sm:grid-cols-2 gap-3">
              <a
                href={tallaReels.medir}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-2xl bg-sand p-4 text-olive hover:bg-sand/70 transition-colors"
              >
                <Instagram className="w-5 h-5 text-warmBrown shrink-0" />
                <span className="text-sm">
                  <strong className="font-serif block text-base">Cómo medir tu cabeza</strong>
                  Video en Instagram
                </span>
              </a>
              <a
                href={tallaReels.conversion}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-2xl bg-sand p-4 text-olive hover:bg-sand/70 transition-colors"
              >
                <Instagram className="w-5 h-5 text-warmBrown shrink-0" />
                <span className="text-sm">
                  <strong className="font-serif block text-base">Conversión de talla MX a US</strong>
                  Video en Instagram
                </span>
              </a>
            </div>
          </>
        )
      }

      case "entrega":
        return (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {entregas.map((e) => (
                <OptionCard
                  key={e.id}
                  selected={design.entrega === e.id}
                  onClick={() => update({ entrega: e.id })}
                  title={e.label}
                  description={e.description}
                />
              ))}
            </div>
            <SectionTitle>Tus datos</SectionTitle>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Nombre">
                <Input
                  value={design.nombre ?? ""}
                  onChange={(e) => update({ nombre: e.target.value })}
                  autoComplete="name"
                  className={inputCls}
                />
              </Field>
              <Field label="Ciudad">
                <Input
                  value={design.ciudad ?? ""}
                  onChange={(e) => update({ ciudad: e.target.value })}
                  autoComplete="address-level2"
                  className={inputCls}
                />
              </Field>
            </div>
            <div className="mt-4">
              <Field label="Notas (opcional)">
                <Textarea
                  value={design.notas ?? ""}
                  onChange={(e) => update({ notas: e.target.value })}
                  placeholder="Fecha en que lo necesitas, ocasión, referencias…"
                  className="bg-white border-olive/20"
                />
              </Field>
            </div>
          </>
        )

      case "resumen": {
        const extras = costExtras(design)
        const message = () => buildMessage(design, shareLink())
        return (
          <>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-olive text-cream p-6">
                <p className="text-sm text-cream/70">Anticipo para iniciar</p>
                <p className="font-serif text-4xl mt-1">${(material?.deposit ?? 0).toLocaleString("es-MX")}</p>
                <p className="text-xs text-cream/60 mt-2">El precio final se confirma con tu cotización.</p>
              </div>
              <div className="rounded-2xl bg-sand p-6">
                <p className="text-sm text-olive/70">Tiempo de entrega</p>
                <p className="font-serif text-4xl text-olive mt-1">{tipo?.leadTime}</p>
                <p className="text-xs text-olive/60 mt-2">{entregaStock}</p>
              </div>
            </div>

            {extras.length > 0 && (
              <>
                <SectionTitle>Extras con costo</SectionTitle>
                <ul className="divide-y divide-olive/10 rounded-2xl bg-white border border-olive/10">
                  {extras.map((x) => (
                    <li key={x.label} className="flex justify-between gap-4 px-5 py-3 text-sm text-olive">
                      <span>{x.label}</span>
                      <span className="font-medium text-warmBrown">{x.cost}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}

            <label className="flex items-start gap-3 mt-8 cursor-pointer rounded-2xl border-2 border-olive/10 bg-white p-4">
              <input
                type="checkbox"
                checked={accepted}
                onChange={(e) => setAccepted(e.target.checked)}
                className="mt-1 w-4 h-4 accent-[#b78163]"
              />
              <span className="text-sm text-olive">
                Entiendo que {politicaPersonalizados.charAt(0).toLowerCase() + politicaPersonalizados.slice(1)}
              </span>
            </label>

            <div className="flex flex-col sm:flex-row gap-3 mt-6">
              <Button
                size="lg"
                disabled={!accepted}
                onClick={() => window.open(whatsappUrl(message()), "_blank", "noopener,noreferrer")}
                className="bg-warmBrown hover:bg-warmBrown/90 text-cream font-serif text-base h-12 px-8"
              >
                <MessageCircle className="w-5 h-5 mr-2" />
                Enviar por WhatsApp
              </Button>
              {site.email && (
                <Button
                  size="lg"
                  variant="outline"
                  disabled={!accepted}
                  onClick={() => {
                    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(
                      "Cotización de sombrero personalizado",
                    )}&body=${encodeURIComponent(message())}`
                  }}
                  className="border-olive/30 text-olive font-serif text-base h-12 px-8"
                >
                  <Mail className="w-5 h-5 mr-2" />
                  Enviar por correo
                </Button>
              )}
              <Button
                size="lg"
                variant="ghost"
                onClick={copyLink}
                className="text-olive font-serif text-base h-12 px-6"
              >
                <Link2 className="w-5 h-5 mr-2" />
                {copied ? "Link copiado" : "Copiar link del diseño"}
              </Button>
            </div>
            {!accepted && <p className="text-xs text-olive/60 mt-3">Acepta la política para enviar tu diseño.</p>}
          </>
        )
      }
    }
  }

  /* ---------- resumen lateral ---------- */

  const summaryRows: [string, string | undefined][] = [
    ["Tipo", tipo?.label],
    ["Material", material?.custom ? design.materialOtro || "Otro" : material?.label],
    ["Color", getColor(design)?.label],
    ["Horma", hormas.find((h) => h.id === design.horma)?.label],
    ["Ala", design.horma ? alas.find((a) => a.id === design.ala)?.label : undefined],
    ["Toquilla", toquilla?.label],
    ["Pluma", step > 4 || design.pluma !== "ninguna" ? plumas.find((p) => p.id === design.pluma)?.label : undefined],
    [
      "Grabado",
      Object.values(design.grabado).filter((v) => v?.trim()).length
        ? `${Object.values(design.grabado).filter((v) => v?.trim()).length} posición(es)`
        : design.grabadoWhatsapp
          ? "Por WhatsApp"
          : undefined,
    ],
    ["Tafilete", design.tafilete?.trim() || undefined],
    [
      "Talla",
      design.tallaSistema === "nose"
        ? "Por definir"
        : design.talla
          ? `${design.talla} ${design.tallaSistema?.toUpperCase()}`
          : undefined,
    ],
    ["Entrega", entregas.find((e) => e.id === design.entrega)?.label],
  ]

  return (
    <div ref={topRef} className="scroll-mt-28 grid lg:grid-cols-[minmax(0,1fr)_360px] gap-8 lg:gap-12 items-start">
      <div>
        {/* Progreso */}
        <div className="mb-8">
          <div className="flex items-baseline justify-between mb-3">
            <p className="text-sm text-olive/60">
              Paso {step + 1} de {steps.length}
            </p>
            <p className="text-sm text-olive/60 hidden sm:block">{steps[step].label}</p>
          </div>
          <div className="h-1.5 rounded-full bg-olive/10 overflow-hidden">
            <div className="h-full bg-warmBrown transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
          <div className="hidden md:flex flex-wrap gap-x-4 gap-y-1 mt-3">
            {steps.map((s, i) => (
              <button
                key={s.id}
                type="button"
                disabled={!canReach(i)}
                onClick={() => goTo(i)}
                className={cn(
                  "text-xs transition-colors disabled:cursor-not-allowed",
                  i === step ? "text-warmBrown font-semibold" : "text-olive/50 hover:text-olive disabled:hover:text-olive/50",
                )}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl text-olive mb-6">{steps[step].label}</h2>

        <div key={step} className="animate-fade-in">
          {renderStep()}
        </div>

        {error && (
          <p role="alert" className="mt-6 text-sm text-red-700 bg-red-50 rounded-xl px-4 py-3">
            {error}
          </p>
        )}

        <div className="flex items-center justify-between gap-3 mt-10 pt-6 border-t border-olive/10">
          <Button
            variant="ghost"
            onClick={() => goTo(Math.max(0, step - 1))}
            disabled={step === 0}
            className="text-olive font-serif"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Atrás
          </Button>
          {step < steps.length - 1 && (
            <Button onClick={next} className="bg-olive hover:bg-olive/90 text-cream font-serif h-11 px-8">
              {step === steps.length - 2 ? "Ver resumen" : "Siguiente"}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          )}
        </div>
      </div>

      {/* Resumen en vivo */}
      <aside className="lg:sticky lg:top-28 rounded-3xl bg-white border border-olive/10 shadow-xl overflow-hidden">
        <div className="bg-sand/70">
          <HatPreview design={design} className="w-full h-56" />
        </div>
        <div className="p-6">
          <p className="font-serif text-xl text-olive mb-1">Tu diseño</p>
          <p className="text-xs text-olive/50 mb-4">Ilustración de referencia.</p>
          <dl className="space-y-2 text-sm">
            {summaryRows
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4">
                  <dt className="text-olive/60">{k}</dt>
                  <dd className="text-olive text-right font-medium">{v}</dd>
                </div>
              ))}
            {!summaryRows.some(([, v]) => v) && <p className="text-olive/50">Empieza eligiendo el tipo.</p>}
          </dl>
          {material && (
            <div className="mt-5 pt-4 border-t border-olive/10 flex justify-between text-sm">
              <span className="text-olive/60">Anticipo</span>
              <span className="font-serif text-lg text-warmBrown">${material.deposit.toLocaleString("es-MX")}</span>
            </div>
          )}
          <button
            type="button"
            onClick={copyLink}
            className="mt-4 inline-flex items-center gap-2 text-xs text-olive/60 hover:text-warmBrown"
          >
            <Link2 className="w-3.5 h-3.5" />
            {copied ? "Link copiado" : "Copiar link para compartir"}
          </button>
        </div>
      </aside>
    </div>
  )
}
