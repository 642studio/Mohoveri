import { useId } from "react"
import { brillos, getColor, letrasColores, type Design, type HormaId } from "@/lib/configurador"

/** Ilustración de referencia, no es una foto del producto. */

const hormaShape: Record<HormaId, { h: number; dip: number; taper: number }> = {
  yori: { h: 90, dip: 16, taper: 12 },
  yoreme: { h: 82, dip: 8, taper: 8 },
  sinaloa: { h: 100, dip: 22, taper: 14 },
  lagos: { h: 78, dip: 12, taper: 6 },
  personalizada: { h: 88, dip: 14, taper: 10 },
}

function shade(hex: string, amount: number) {
  const n = Number.parseInt(hex.slice(1), 16)
  const mix = (c: number) => Math.max(0, Math.min(255, Math.round(amount < 0 ? c * (1 + amount) : c + (255 - c) * amount)))
  const r = mix((n >> 16) & 255)
  const g = mix((n >> 8) & 255)
  const b = mix(n & 255)
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`
}

export function HatPreview({ design, className }: { design: Design; className?: string }) {
  const uid = useId().replace(/:/g, "")
  const isStraw = design.tipo === "sombrero"
  const base = getColor(design)?.hex ?? (isStraw ? "#e3cf9e" : "#8a6a4c")
  const shape = hormaShape[design.horma ?? "yori"]

  const baseY = 150
  const top = baseY - shape.h
  const L = 108 + shape.taper * 0.2
  const R = 212 - shape.taper * 0.2
  const tl = 108 + shape.taper
  const tr = 212 - shape.taper
  const crown = `M${L},${baseY} C${L - 3},${baseY - 40} ${tl - 6},${top + 18} ${tl},${top} Q160,${top + shape.dip * 2} ${tr},${top} C${tr + 6},${top + 18} ${R + 3},${baseY - 40} ${R},${baseY} Z`
  const dent = `M${tl + 14},${top + 6} Q160,${top + shape.dip * 2 + 16} ${tr - 14},${top + 6}`

  const brim = isStraw
    ? "M16,150 Q160,176 304,150 Q312,160 294,168 Q160,200 26,168 Q8,160 16,150 Z"
    : "M36,134 Q70,150 110,148 L210,148 Q250,150 284,134 Q298,150 270,162 Q160,204 50,162 Q22,150 36,134 Z"

  const bandColor =
    design.toquilla === "lana"
      ? shade(base, -0.35)
      : design.toquilla === "talabarteria"
        ? "#8b5a2b"
        : design.toquilla === "exotica"
          ? "#5a4632"
          : design.toquilla === "biplay"
            ? "#b78163"
            : shade(base, -0.25)

  const brillo = design.toquilla === "lana" || design.toquilla === "biplay" ? brillos.find((b) => b.id === design.brillo) : undefined
  const letras = design.toquilla === "lana" || design.toquilla === "biplay" ? design.letras?.trim().toUpperCase() : ""
  const letrasHex = letrasColores.find((c) => c.id === design.letrasColor)?.hex ?? "#cfd2d8"
  const featherScale = design.pluma === "grande" ? 1.35 : design.pluma === "mediana" ? 1.1 : 0.85

  return (
    <svg viewBox="0 0 320 220" className={className} role="img" aria-label="Ilustración de tu sombrero">
      <defs>
        <clipPath id={`crown-${uid}`}>
          <path d={crown} />
        </clipPath>
        <linearGradient id={`vol-${uid}`} x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.28" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0.08" />
          <stop offset="1" stopColor="#000" stopOpacity="0.32" />
        </linearGradient>
        <pattern id={`weave-${uid}`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M0,3 H6 M3,0 V6" stroke="#000" strokeOpacity="0.09" strokeWidth="1" />
        </pattern>
        <pattern id={`scale-${uid}`} width="8" height="6" patternUnits="userSpaceOnUse">
          <path d="M0,6 Q4,0 8,6" fill="none" stroke="#fff" strokeOpacity="0.25" strokeWidth="1" />
        </pattern>
      </defs>

      <ellipse cx="160" cy="196" rx="120" ry="10" fill="#2c2615" opacity="0.12" />

      {/* Ala */}
      <path d={brim} fill={shade(base, -0.08)} />
      {isStraw && <path d={brim} fill={`url(#weave-${uid})`} />}
      <path d={brim} fill="none" stroke={shade(base, -0.4)} strokeOpacity="0.5" strokeWidth="1.2" />

      {/* Copa */}
      <path d={crown} fill={base} />
      {isStraw && <path d={crown} fill={`url(#weave-${uid})`} />}
      <path d={crown} fill={`url(#vol-${uid})`} />
      <path d={dent} fill="none" stroke={shade(base, -0.45)} strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" />

      {/* Toquilla */}
      <g clipPath={`url(#crown-${uid})`}>
        <rect x="90" y="126" width="140" height="20" fill={bandColor} />
        {design.toquilla === "biplay" && <rect x="90" y="133" width="140" height="6" fill="#2c2615" opacity="0.85" />}
        {design.toquilla === "exotica" && <rect x="90" y="126" width="140" height="20" fill={`url(#scale-${uid})`} />}
        {design.toquilla === "talabarteria" && (
          <path d="M90,129 H230 M90,143 H230" stroke="#f3d9b1" strokeWidth="1" strokeDasharray="3 3" />
        )}
        {brillo && (
          <g>
            {Array.from({ length: 22 }).map((_, i) => (
              <circle key={i} cx={96 + i * 6.2} cy={136} r="1.9" fill={brillo.hex} stroke="#fff" strokeOpacity="0.4" strokeWidth="0.5" />
            ))}
          </g>
        )}
        {letras && (
          <text x="160" y="140" textAnchor="middle" fontFamily="Georgia, serif" fontSize="11" fontWeight="700" fill={letrasHex} letterSpacing="2">
            {letras}
          </text>
        )}
      </g>
      {(design.toquilla === "lana" || design.toquilla === "exotica") && (
        <rect x="186" y="128" width="12" height="16" rx="2" fill="none" stroke="#d6b25e" strokeWidth="2" />
      )}

      {/* Pluma */}
      {design.pluma && design.pluma !== "ninguna" && (
        <g transform={`translate(200 138) rotate(-58) scale(${featherScale})`}>
          <path d="M0,0 C6,-14 8,-38 2,-62 C-6,-40 -8,-16 0,0 Z" fill="#6f5a45" />
          <path d="M0,0 C1,-20 2,-40 2,-62" stroke="#e9dccb" strokeWidth="1" fill="none" />
          <path d="M-3,-18 L-7,-22 M-3,-30 L-8,-34 M3,-24 L7,-28 M3,-38 L7,-42" stroke="#e9dccb" strokeOpacity="0.6" strokeWidth="0.8" />
        </g>
      )}
    </svg>
  )
}
