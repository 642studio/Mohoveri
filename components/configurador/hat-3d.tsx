"use client"

/**
 * Sombrero 3D procedural (three.js / react-three-fiber).
 * La copa y el ala se generan con LatheGeometry y se deforman según la horma.
 * Si más adelante existe un modelo .glb real, se reemplazan <Crown/> y <Brim/> sin tocar el resto.
 */

import { useEffect, useMemo, useRef, type RefObject } from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { CameraControls, ContactShadows, Environment, Lightformer } from "@react-three/drei"
import * as THREE from "three"
import {
  brillos,
  getColor,
  grabadoPosiciones,
  letrasColores,
  type Design,
  type GrabadoPos,
  type HormaId,
} from "@/lib/configurador"

/* ---------- parámetros ---------- */

const R0 = 0.52 // radio de la base de la copa
const OVAL = 1.12 // la cabeza es más larga de frente a atrás
const SEG = 128

type Shape = { H: number; dip: number; pinch: number; taper: number; drop: number }
const hormaShape: Record<HormaId, Shape> = {
  yori: { H: 0.62, dip: 0.1, pinch: 0.2, taper: 0.06, drop: 0.06 },
  yoreme: { H: 0.56, dip: 0.05, pinch: 0.1, taper: 0.04, drop: 0.03 },
  sinaloa: { H: 0.7, dip: 0.14, pinch: 0.26, taper: 0.08, drop: 0.08 },
  lagos: { H: 0.54, dip: 0.08, pinch: 0.12, taper: 0.03, drop: 0.04 },
  personalizada: { H: 0.62, dip: 0.09, pinch: 0.16, taper: 0.05, drop: 0.05 },
}

const smooth = (t: number) => {
  const x = Math.min(1, Math.max(0, t))
  return x * x * (3 - 2 * x)
}

/** Une las normales de la costura de un Lathe para que no se vea una línea. */
function fixSeam(geo: THREE.BufferGeometry, points: number) {
  const n = geo.attributes.normal as THREE.BufferAttribute
  const last = SEG * points
  for (let j = 0; j < points; j++) {
    const a = j
    const b = last + j
    const x = (n.getX(a) + n.getX(b)) / 2
    const y = (n.getY(a) + n.getY(b)) / 2
    const z = (n.getZ(a) + n.getZ(b)) / 2
    n.setXYZ(a, x, y, z)
    n.setXYZ(b, x, y, z)
  }
  n.needsUpdate = true
}

/** Deformación de la copa: óvalo, pellizco frontal, hendidura superior y caída al frente. */
function deformCrown(v: THREE.Vector3, s: Shape) {
  const h = v.y / s.H
  v.z *= OVAL
  const zf = Math.max(v.z, 0) / (R0 * OVAL)
  v.x *= 1 - s.pinch * zf * zf * smooth((h - 0.45) / 0.55)
  v.y -= s.dip * Math.exp(-(v.x * v.x) / 0.045) * smooth((h - 0.72) / 0.28)
  v.y -= s.drop * (v.z / (R0 * OVAL)) * h
}

function crownGeometry(s: Shape, inset = 0) {
  const pts: THREE.Vector2[] = []
  const rTop = R0 - s.taper
  const N = 18
  for (let k = 0; k <= N; k++) {
    const t = k / N
    const r = R0 + 0.015 * Math.sin(t * Math.PI) - s.taper * Math.pow(t, 1.6)
    pts.push(new THREE.Vector2(r - inset, t * s.H * 0.9))
  }
  // hombro redondeado
  for (let k = 1; k <= 6; k++) {
    const a = (k / 6) * (Math.PI / 2)
    pts.push(new THREE.Vector2(rTop - 0.06 + 0.06 * Math.cos(a) - inset, s.H * 0.9 + s.H * 0.1 * Math.sin(a)))
  }
  for (let k = 1; k <= 8; k++) {
    pts.push(new THREE.Vector2((rTop - 0.06) * (1 - k / 8) - inset * (1 - k / 8), s.H))
  }
  const geo = new THREE.LatheGeometry(pts, SEG, Math.PI)
  const pos = geo.attributes.position as THREE.BufferAttribute
  const v = new THREE.Vector3()
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i)
    deformCrown(v, s)
    pos.setXYZ(i, v.x, v.y, v.z)
  }
  geo.computeVertexNormals()
  fixSeam(geo, pts.length)
  return geo
}

function brimGeometry(straw: boolean) {
  const R = straw ? 1.18 : 1.08
  const pts = [
    new THREE.Vector2(R0 - 0.02, 0.006),
    ...Array.from({ length: 12 }, (_, k) => new THREE.Vector2(R0 + ((R - R0) * (k + 1)) / 12, 0.006)),
    new THREE.Vector2(R + 0.012, -0.006),
    new THREE.Vector2(R, -0.018),
    ...Array.from({ length: 12 }, (_, k) => new THREE.Vector2(R - ((R - R0) * (k + 1)) / 12, -0.018)),
    new THREE.Vector2(R0 - 0.02, -0.018),
  ]
  const geo = new THREE.LatheGeometry(pts, SEG, Math.PI)
  const pos = geo.attributes.position as THREE.BufferAttribute
  const v = new THREE.Vector3()
  const curl = straw ? 0.1 : 0.42
  const droop = straw ? 0.1 : 0.1
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i)
    const r = Math.hypot(v.x, v.z)
    const t = Math.min(1, Math.max(0, (r - R0) / (R - R0)))
    const theta = Math.atan2(v.x, v.z)
    const side = Math.pow(Math.sin(theta), 2)
    const front = v.z > 0 ? 1 : 0.55
    v.y += curl * side * t * t - droop * (1 - side) * front * t * t
    v.z *= OVAL
    pos.setXYZ(i, v.x, v.y, v.z)
  }
  geo.computeVertexNormals()
  fixSeam(geo, pts.length)
  return geo
}

function bandGeometry(s: Shape) {
  const pts = [0.015, 0.05, 0.09, 0.13, 0.165].map((y) => new THREE.Vector2(R0 + 0.012 + 0.015 * Math.sin((y / s.H / 0.9) * Math.PI), y))
  const geo = new THREE.LatheGeometry(pts, SEG, Math.PI)
  const pos = geo.attributes.position as THREE.BufferAttribute
  const v = new THREE.Vector3()
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i)
    deformCrown(v, s)
    pos.setXYZ(i, v.x, v.y, v.z)
  }
  geo.computeVertexNormals()
  fixSeam(geo, pts.length)
  return geo
}

/** Punto sobre la copa a cierta altura (0..1) y ángulo (0 = frente, + = izquierda del usuario). */
function crownPoint(s: Shape, phi: number, h: number, out = 0.03) {
  const r = R0 + 0.015 * Math.sin(h * Math.PI) - s.taper * Math.pow(h, 1.6) + out
  const v = new THREE.Vector3(Math.sin(phi) * r, h * s.H * 0.9, Math.cos(phi) * r)
  deformCrown(v, s)
  return v
}

/* ---------- texturas ---------- */

function strawTexture() {
  const c = document.createElement("canvas")
  c.width = c.height = 256
  const g = c.getContext("2d")!
  g.fillStyle = "#808080"
  g.fillRect(0, 0, 256, 256)
  for (let y = 0; y < 256; y += 8) {
    for (let x = 0; x < 256; x += 8) {
      const odd = ((x + y) / 8) % 2
      g.fillStyle = odd ? "#9a9a9a" : "#6a6a6a"
      g.fillRect(x, y, 8, 8)
      g.fillStyle = "rgba(0,0,0,0.18)"
      g.fillRect(x, y + (odd ? 7 : 0), 8, 1)
    }
  }
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(40, 6)
  return t
}

function shade(hex: string, amount: number) {
  const c = new THREE.Color(hex)
  return amount < 0 ? c.multiplyScalar(1 + amount) : c.lerp(new THREE.Color("#ffffff"), amount)
}

function bandTexture(d: Design, base: string) {
  const W = 2048
  const H = 96
  const c = document.createElement("canvas")
  c.width = W
  c.height = H
  const g = c.getContext("2d")!
  const extras = d.toquilla === "lana" || d.toquilla === "biplay"

  const bg =
    d.toquilla === "lana"
      ? `#${shade(base, -0.4).getHexString()}`
      : d.toquilla === "talabarteria"
        ? "#8b5a2b"
        : d.toquilla === "exotica"
          ? "#4e3b2a"
          : d.toquilla === "biplay"
            ? "#b78163"
            : `#${shade(base, -0.3).getHexString()}`
  g.fillStyle = bg
  g.fillRect(0, 0, W, H)

  if (d.toquilla === "biplay") {
    g.fillStyle = "#2c2615"
    g.fillRect(0, H * 0.36, W, H * 0.28)
  }
  if (d.toquilla === "exotica") {
    g.strokeStyle = "rgba(255,255,255,0.22)"
    g.lineWidth = 2
    for (let y = 6; y < H; y += 12)
      for (let x = (y / 12) % 2 ? 8 : 0; x < W; x += 16) {
        g.beginPath()
        g.arc(x, y, 8, Math.PI, 0)
        g.stroke()
      }
  }
  if (d.toquilla === "talabarteria") {
    g.strokeStyle = "#f3d9b1"
    g.lineWidth = 3
    g.setLineDash([10, 8])
    for (const y of [12, H - 12]) {
      g.beginPath()
      g.moveTo(0, y)
      g.lineTo(W, y)
      g.stroke()
    }
    g.setLineDash([])
  }

  const letras = extras ? d.letras?.trim().toUpperCase() : ""
  const brillo = extras ? brillos.find((b) => b.id === d.brillo) : undefined
  if (brillo) {
    const [c1, c2] = brillo.id === "negro-plata" ? ["#111", "#d9dbe0"] : [brillo.hex, brillo.hex]
    for (let x = 10, k = 0; x < W; x += 22, k++) {
      if (letras && Math.abs(x - W / 2) < 120) continue
      const grad = g.createRadialGradient(x - 3, H / 2 - 3, 1, x, H / 2, 9)
      grad.addColorStop(0, "#ffffff")
      grad.addColorStop(0.35, k % 2 ? c2 : c1)
      grad.addColorStop(1, `#${shade(k % 2 ? c2 : c1, -0.45).getHexString()}`)
      g.fillStyle = grad
      g.beginPath()
      g.arc(x, H / 2, 9, 0, Math.PI * 2)
      g.fill()
    }
  }
  if (letras) {
    g.font = "bold 64px Georgia, serif"
    g.textAlign = "center"
    g.textBaseline = "middle"
    g.fillStyle = letrasColores.find((l) => l.id === d.letrasColor)?.hex ?? "#cfd2d8"
    g.shadowColor = "rgba(0,0,0,0.5)"
    g.shadowBlur = 4
    g.fillText(letras, W / 2, H / 2 + 3)
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

/* ---------- piezas ---------- */

function Feather({
  size,
  position,
  rotation,
  matRef,
}: {
  size: number
  position: THREE.Vector3
  rotation: THREE.Euler
  matRef: RefObject<THREE.MeshStandardMaterial | null>
}) {
  const geo = useMemo(() => {
    const sh = new THREE.Shape()
    sh.moveTo(0, 0)
    sh.bezierCurveTo(0.07, 0.12, 0.08, 0.38, 0.015, 0.62)
    sh.bezierCurveTo(-0.05, 0.4, -0.06, 0.15, 0, 0)
    return new THREE.ShapeGeometry(sh, 24)
  }, [])
  return (
    <group position={position} rotation={rotation} scale={size}>
      <mesh geometry={geo} castShadow>
        <meshStandardMaterial ref={matRef} color="#6b5440" roughness={0.85} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0.008, 0.3, 0.002]} rotation={[0, 0, -0.02]}>
        <boxGeometry args={[0.006, 0.62, 0.004]} />
        <meshStandardMaterial color="#e9dccb" roughness={0.6} />
      </mesh>
    </group>
  )
}

const grabadoSpots: Record<GrabadoPos, { phi: number; h?: number; brim?: boolean }> = {
  fi: { phi: 0.38, h: 0.55 },
  fd: { phi: -0.38, h: 0.55 },
  di: { phi: Math.PI - 0.38, h: 0.55 },
  dd: { phi: Math.PI + 0.38, h: 0.55 },
  ci: { phi: Math.PI / 2, h: 0.55 },
  cd: { phi: -Math.PI / 2, h: 0.55 },
  bi: { phi: Math.PI / 2 + 0.25, brim: true },
  bd: { phi: -Math.PI / 2 - 0.25, brim: true },
}

type Part = "crown" | "brim" | "band" | "feather" | "spots"

const sectionParts: Record<string, Part[]> = {
  tipo: ["crown", "brim"],
  material: ["crown", "brim"],
  color: ["crown", "brim"],
  horma: ["crown"],
  ala: ["brim"],
  toquilla: ["band"],
  brillos: ["band"],
  letras: ["band"],
  pluma: ["feather"],
  grabado: ["spots"],
  tafilete: ["crown"],
  talla: ["crown"],
}

/** Destello rápido sobre las piezas de la sección activa. */
function useHighlight(section: string, mats: Record<Part, RefObject<THREE.MeshStandardMaterial | null>>) {
  const start = useRef(0)
  useEffect(() => {
    start.current = performance.now()
  }, [section])
  useFrame(() => {
    const t = (performance.now() - start.current) / 900
    const k = t < 1 ? Math.abs(Math.sin(t * Math.PI * 2)) * (1 - t) * 0.55 : 0
    const parts = sectionParts[section] ?? []
    ;(Object.keys(mats) as Part[]).forEach((p) => {
      const m = mats[p].current
      if (!m || p === "spots") return
      m.emissive.set("#fff4e0")
      m.emissiveIntensity = parts.includes(p) ? k : 0
    })
  })
}

/** Posición, normal y orientación del texto de cada punto de grabado. */
function spotFrame(id: GrabadoPos, s: Shape, straw: boolean) {
  const spot = grabadoSpots[id]
  const R = straw ? 1.18 : 1.08
  if (spot.brim) {
    const curl = straw ? 0.1 : 0.42
    const r = R * 0.9
    const t = (r - R0) / (R - R0)
    const side = Math.pow(Math.sin(spot.phi), 2)
    const radial = new THREE.Vector3(Math.sin(spot.phi), 0, Math.cos(spot.phi) * OVAL).normalize()
    const pos = new THREE.Vector3(Math.sin(spot.phi) * r, curl * side * t * t, Math.cos(spot.phi) * r * OVAL)
    const slope = (2 * curl * side * t) / (R - R0)
    const normal = new THREE.Vector3(0, 1, 0).addScaledVector(radial, -slope).normalize()
    pos.addScaledVector(normal, 0.012)
    return { pos, normal, up: radial }
  }
  const pos = crownPoint(s, spot.phi, spot.h ?? 0.5, 0.012)
  const normal = new THREE.Vector3(Math.sin(spot.phi), 0, Math.cos(spot.phi)).normalize()
  return { pos, normal, up: new THREE.Vector3(0, 1, 0) }
}

function EngraveLabel({ text, frame, color }: { text: string; frame: ReturnType<typeof spotFrame>; color: string }) {
  const tex = useMemo(() => {
    const c = document.createElement("canvas")
    c.width = 512
    c.height = 128
    const g = c.getContext("2d")!
    g.font = "bold 84px Georgia, serif"
    g.textAlign = "center"
    g.textBaseline = "middle"
    g.fillStyle = color
    g.fillText(text.toUpperCase().slice(0, 12), 256, 68)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    return t
  }, [text, color])
  useEffect(() => () => tex.dispose(), [tex])
  const quat = useMemo(() => {
    const m = new THREE.Matrix4().lookAt(frame.normal, new THREE.Vector3(0, 0, 0), frame.up)
    return new THREE.Quaternion().setFromRotationMatrix(m)
  }, [frame])
  return (
    <mesh position={frame.pos} quaternion={quat}>
      <planeGeometry args={[0.26, 0.065]} />
      <meshBasicMaterial map={tex} transparent depthWrite={false} polygonOffset polygonOffsetFactor={-2} />
    </mesh>
  )
}

function Spot({ position, filled, active }: { position: THREE.Vector3; filled: boolean; active: boolean }) {
  const mat = useRef<THREE.MeshStandardMaterial>(null)
  const mesh = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => {
    if (!mat.current || !mesh.current) return
    const k = active ? 0.6 + 0.4 * Math.sin(clock.elapsedTime * 6) : 0
    mat.current.emissiveIntensity = active ? 0.8 + k : filled ? 0.5 : 0.15
    const sc = active ? 1.35 + 0.15 * Math.sin(clock.elapsedTime * 6) : 1
    mesh.current.scale.setScalar(sc)
  })
  return (
    <mesh ref={mesh} position={position}>
      <sphereGeometry args={[0.032, 24, 24]} />
      <meshStandardMaterial
        ref={mat}
        color={active ? "#f0b48c" : filled ? "#b78163" : "#f7f0eb"}
        emissive={active ? "#ff9b5e" : filled ? "#b78163" : "#ffffff"}
        transparent
        opacity={active ? 1 : 0.85}
      />
    </mesh>
  )
}

function Hat({
  design,
  section,
  focus,
  spotsRef,
}: {
  design: Design
  section: string
  focus?: GrabadoPos
  spotsRef: RefObject<THREE.Group | null>
}) {
  const showSpots = section === "grabado"
  const mats = {
    crown: useRef<THREE.MeshStandardMaterial>(null),
    brim: useRef<THREE.MeshStandardMaterial>(null),
    band: useRef<THREE.MeshStandardMaterial>(null),
    feather: useRef<THREE.MeshStandardMaterial>(null),
    spots: useRef<THREE.MeshStandardMaterial>(null),
  }
  useHighlight(section, mats)
  const straw = design.tipo === "sombrero"
  const shape = hormaShape[design.horma ?? "yori"]
  const base = getColor(design)?.hex ?? (straw ? "#e3cf9e" : "#8a6a4c")

  const crown = useMemo(() => crownGeometry(shape), [shape])
  const brim = useMemo(() => brimGeometry(straw), [straw])
  const band = useMemo(() => bandGeometry(shape), [shape])
  const weave = useMemo(() => (straw ? strawTexture() : null), [straw])
  const bandTex = useMemo(
    () => bandTexture(design, base),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [design.toquilla, design.brillo, design.letras, design.letrasColor, base],
  )
  useEffect(() => () => bandTex.dispose(), [bandTex])

  const frames = useMemo(
    () => Object.fromEntries(grabadoPosiciones.map((p) => [p.id, spotFrame(p.id, shape, straw)])) as Record<GrabadoPos, ReturnType<typeof spotFrame>>,
    [shape, straw],
  )
  // El grabado se ve como quemado: más claro sobre fieltro oscuro, más oscuro sobre tonos claros
  const engraveColor = new THREE.Color(base).getHSL({ h: 0, s: 0, l: 0 }).l > 0.5 ? "rgba(60,40,25,0.75)" : "rgba(235,215,190,0.8)"

  const feltProps = {
    color: base,
    roughness: straw ? 0.8 : 0.95,
    sheen: straw ? 0 : 1,
    sheenRoughness: 0.7,
    sheenColor: new THREE.Color(base).lerp(new THREE.Color("#ffffff"), 0.35),
    map: weave ?? undefined,
    bumpMap: weave ?? undefined,
    bumpScale: 1.5,
    side: THREE.DoubleSide,
  }

  // Hebilla en el costado derecho del usuario
  const buckleAt = crownPoint(shape, -1.05, 0.09, 0.03)
  // Pluma en el costado izquierdo, metida en la toquilla
  const featherAt = crownPoint(shape, 1.2, 0.08, 0.04)
  const featherSize = design.pluma === "grande" ? 1.4 : design.pluma === "mediana" ? 1.1 : 0.8

  return (
    <group position={[0, -0.25, 0]}>
      <mesh geometry={crown} castShadow receiveShadow>
        <meshPhysicalMaterial ref={mats.crown} {...feltProps} />
      </mesh>
      <mesh geometry={brim} castShadow receiveShadow>
        <meshPhysicalMaterial ref={mats.brim} {...feltProps} color={`#${shade(base, -0.06).getHexString()}`} />
      </mesh>

      {design.toquilla && (
        <mesh geometry={band} castShadow>
          <meshStandardMaterial
            ref={mats.band}
            map={bandTex}
            roughness={design.toquilla === "exotica" || design.toquilla === "talabarteria" ? 0.5 : 0.85}
            metalness={0}
          />
        </mesh>
      )}

      {(design.toquilla === "lana" || design.toquilla === "exotica" || design.toquilla === "talabarteria") && (
        <mesh position={buckleAt} rotation={[0, -1.05, Math.PI / 4]}>
          <torusGeometry args={[0.055, 0.009, 8, 4]} />
          <meshStandardMaterial color="#d6b25e" metalness={1} roughness={0.25} />
        </mesh>
      )}

      {design.pluma && design.pluma !== "ninguna" && (
        <Feather matRef={mats.feather} size={featherSize} position={featherAt} rotation={new THREE.Euler(0, 1.2, -0.6)} />
      )}

      {/* Texto grabado (siempre visible) */}
      {grabadoPosiciones.map((p) => {
        const txt = design.grabado[p.id]?.trim()
        return txt ? <EngraveLabel key={p.id} text={txt} frame={frames[p.id]} color={engraveColor} /> : null
      })}

      {/* Puntos de grabado (solo en la sección Grabado) */}
      <group ref={spotsRef} visible={showSpots}>
        {showSpots &&
          grabadoPosiciones.map((p) => {
            const f = frames[p.id]
            const filled = !!design.grabado[p.id]?.trim()
            // Con texto, el punto se coloca justo arriba del grabado para no taparlo
            const pos = f.pos.clone().addScaledVector(f.normal, 0.025).addScaledVector(f.up, filled ? 0.075 : 0)
            return <Spot key={p.id} position={pos} filled={filled} active={focus === p.id} />
          })}
      </group>
    </group>
  )
}

/* ---------- cámara ---------- */

type View = { pos: [number, number, number]; target: [number, number, number] }
const front34: View = { pos: [2.5, 1.45, 3.15], target: [0, 0, 0] }
const views: Record<string, View> = {
  tipo: front34,
  material: { pos: [-2.2, 1.1, 2.6], target: [0, 0, 0] },
  color: front34,
  horma: { pos: [3.3, 0.45, 0.2], target: [0, 0.05, 0] },
  ala: { pos: [1.4, 3.1, 1.9], target: [0, -0.1, 0] },
  toquilla: { pos: [1.5, 0.7, 2.9], target: [0, -0.1, 0] },
  brillos: { pos: [-1.3, 0.6, 2.9], target: [0, -0.12, 0] },
  letras: { pos: [0, 0.55, 3.0], target: [0, -0.12, 0] },
  pluma: { pos: [3.0, 1.0, 0.9], target: [0, 0.05, 0] },
  grabado: { pos: [2.2, 1.9, 2.4], target: [0, 0, 0] },
  tafilete: { pos: [0.5, -1.9, 1.6], target: [0, 0, 0] },
  talla: { pos: [-2.6, 1.0, -1.8], target: [0, 0, 0] },
}

/** Vista hacia un punto de grabado: la cámara se coloca del lado de ese punto. */
function grabadoView(id: GrabadoPos): View {
  const spot = grabadoSpots[id]
  const phi = spot.phi
  const dist = 3.1
  return spot.brim
    ? { pos: [Math.sin(phi) * dist * 0.75, 2.4, Math.cos(phi) * dist * 0.75 + 0.6], target: [Math.sin(phi) * 0.5, -0.15, Math.cos(phi) * 0.5] }
    : { pos: [Math.sin(phi) * dist, 0.9, Math.cos(phi) * dist], target: [0, 0.05, 0] }
}

function CameraRig({ section, focus }: { section: string; focus?: GrabadoPos }) {
  const ref = useRef<CameraControls>(null)
  useEffect(() => {
    const v = section === "grabado" && focus ? grabadoView(focus) : (views[section] ?? front34)
    ref.current?.setLookAt(...v.pos, ...v.target, true)
  }, [section, focus])
  return (
    <CameraControls
      ref={ref}
      minDistance={1.8}
      maxDistance={6}
      minPolarAngle={0.2}
      maxPolarAngle={Math.PI * 0.82}
      smoothTime={0.45}
      truckSpeed={0}
    />
  )
}

/** Toma una imagen del sombrero desde la vista 3/4 frontal, sin puntos de grabado. */
function Capturer({
  captureRef,
  spotsRef,
}: {
  captureRef?: RefObject<((visible?: HTMLCanvasElement | null) => string | null) | null>
  spotsRef: RefObject<THREE.Group | null>
}) {
  const get = useThree((s) => s.get)
  const captureFn = useRef((visible?: HTMLCanvasElement | null) => {
    const { gl, scene, camera } = get()
    // En dev el Canvas puede montarse dos veces; solo sirve el que está en la página.
    if (visible && gl.domElement !== visible) return null
    const pos = camera.position.clone()
    const quat = camera.quaternion.clone()
    const spotsVisible = spotsRef.current?.visible ?? false
    if (spotsRef.current) spotsRef.current.visible = false
    camera.position.set(...front34.pos)
    camera.lookAt(...front34.target)
    camera.updateMatrixWorld()
    gl.setRenderTarget(null)
    gl.render(scene, camera)
    const url = gl.domElement.toDataURL("image/png")
    camera.position.copy(pos)
    camera.quaternion.copy(quat)
    camera.updateMatrixWorld()
    if (spotsRef.current) spotsRef.current.visible = spotsVisible
    return url
  }).current
  // Se registra desde el loop de render (y no en un efecto) para quedarse siempre con el Canvas vivo.
  useFrame(() => {
    if (captureRef && captureRef.current !== captureFn) captureRef.current = captureFn
  })
  useEffect(
    () => () => {
      if (captureRef?.current === captureFn) captureRef.current = null
    },
    [captureRef, captureFn],
  )
  return null
}

/* ---------- escena ---------- */

export default function Hat3D({
  design,
  section,
  focus,
  captureRef,
}: {
  design: Design
  section: string
  focus?: GrabadoPos
  captureRef?: RefObject<((visible?: HTMLCanvasElement | null) => string | null) | null>
}) {
  const spotsRef = useRef<THREE.Group>(null)
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: front34.pos, fov: 32 }}
      gl={{ antialias: true, preserveDrawingBuffer: true }}
      style={{ touchAction: "none" }}
    >
      <Capturer captureRef={captureRef} spotsRef={spotsRef} />
      <ambientLight intensity={0.35} />
      <directionalLight
        position={[3, 5, 3]}
        intensity={1.6}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />
      <directionalLight position={[-4, 2, -2]} intensity={0.5} color="#ffe8d0" />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={2} position={[0, 4, 2]} scale={[6, 2, 1]} />
        <Lightformer form="rect" intensity={1} color="#ffd9b8" position={[-4, 1, 0]} rotation-y={Math.PI / 2} scale={[4, 2, 1]} />
        <Lightformer form="rect" intensity={0.8} position={[4, 1, -1]} rotation-y={-Math.PI / 2} scale={[4, 2, 1]} />
      </Environment>

      <Hat design={design} section={section} focus={focus} spotsRef={spotsRef} />
      {/* Debajo del punto más bajo del ala para que la sombra no la corte */}
      <ContactShadows position={[0, -0.42, 0]} opacity={0.45} scale={4.5} blur={2.4} far={1.4} />
      <CameraRig section={section} focus={focus} />
    </Canvas>
  )
}
