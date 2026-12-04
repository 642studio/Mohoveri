"use client"

import { useState } from "react"
import Link from "next/link"
import { MessageCircle, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"
import { whatsappUrl } from "@/lib/site"
import { categorias, modelos, type Categoria, type Modelo } from "@/lib/modelos"

function ModeloCard({ modelo }: { modelo: Modelo }) {
  const [i, setI] = useState(0)
  const cat = categorias.find((c) => c.id === modelo.categoria)!
  const individual = cat.uso === "individual"

  return (
    <article className="group rounded-3xl bg-white border border-olive/10 overflow-hidden shadow-sm hover:shadow-xl transition-shadow">
      <div className="relative aspect-[3/2] bg-[#a8764f] overflow-hidden">
        <img
          src={modelo.fotos[i]}
          alt={`${modelo.nombre}, vista ${i + 1}`}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <span className="absolute top-3 left-3 text-[11px] font-medium uppercase tracking-wider bg-cream/90 text-olive rounded-full px-3 py-1">
          {individual ? "Personalizable" : "Hat Bar"}
        </span>
      </div>

      {modelo.fotos.length > 1 && (
        <div className="flex gap-1.5 px-4 pt-3" role="group" aria-label="Otras vistas">
          {modelo.fotos.map((f, k) => (
            <button
              key={f}
              type="button"
              onClick={() => setI(k)}
              aria-label={`Vista ${k + 1}`}
              aria-pressed={i === k}
              className={cn(
                "w-11 h-11 rounded-lg overflow-hidden border-2 transition-all",
                i === k ? "border-warmBrown" : "border-transparent opacity-70 hover:opacity-100",
              )}
            >
              <img src={f} alt="" loading="lazy" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}

      <div className="p-4 pt-3">
        <h3 className="font-serif text-lg text-olive">{modelo.nombre}</h3>
        <p className="text-sm text-olive/60 mb-4">{cat.label}</p>
        {individual ? (
          <Link
            href="/disena"
            className="inline-flex items-center gap-2 text-sm font-medium text-warmBrown hover:text-olive transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            Diseñar uno así
          </Link>
        ) : (
          <a
            href={whatsappUrl(`Hola, me interesa el modelo "${modelo.nombre}" (${modelo.id}) para mi evento.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm font-medium text-warmBrown hover:text-olive transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            Cotizar para mi evento
          </a>
        )}
      </div>
    </article>
  )
}

export function ModelosGallery() {
  const [filtro, setFiltro] = useState<Categoria | "todos">("todos")
  const lista = filtro === "todos" ? modelos : modelos.filter((m) => m.categoria === filtro)

  return (
    <>
      <div className="flex flex-wrap justify-center gap-2 mb-10">
        {[{ id: "todos" as const, label: "Todos" }, ...categorias].map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setFiltro(c.id)}
            aria-pressed={filtro === c.id}
            className={cn(
              "rounded-full px-5 py-2 text-sm border-2 transition-colors",
              filtro === c.id
                ? "bg-olive border-olive text-cream"
                : "bg-white border-olive/10 text-olive hover:border-warmBrown/50",
            )}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {lista.map((m) => (
          <ModeloCard key={m.id} modelo={m} />
        ))}
      </div>
    </>
  )
}
