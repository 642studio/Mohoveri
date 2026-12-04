"use client"

import { useState } from "react"
import Link from "next/link"
import { Calculator, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

type MaterialPrice = {
  material: string
  tier1: number // 50–99 piezas
  tier2: number // 100–150 piezas
  tier3: number // 151+ piezas
}

const MIN_QTY = 50

const pricingData: MaterialPrice[] = [
  { material: "Lona", tier1: 370, tier2: 330, tier3: 310 },
  { material: "Gamuza", tier1: 400, tier2: 360, tier3: 340 },
  { material: "Palma Fina", tier1: 470, tier2: 420, tier3: 400 },
  { material: "Paja", tier1: 475, tier2: 430, tier3: 390 },
  { material: "Vini-piel", tier1: 500, tier2: 475, tier3: 450 },
  { material: "Lana", tier1: 1500, tier2: 1200, tier3: 950 },
]

function priceFor(m: MaterialPrice, qty: number) {
  if (qty < MIN_QTY) return 0
  if (qty <= 99) return m.tier1
  if (qty <= 150) return m.tier2
  return m.tier3
}

export function PriceCalculator() {
  const [material, setMaterial] = useState("")
  const [quantity, setQuantity] = useState("")

  const qty = Number.parseInt(quantity) || 0
  const selected = pricingData.find((m) => m.material === material)
  const unitPrice = selected ? priceFor(selected, qty) : 0
  const totalPrice = unitPrice * qty
  const deposit = Math.round(totalPrice * 0.3)

  return (
    <section
      id="calculadora"
      className="relative py-20 sm:py-32 bg-gradient-to-br from-sand via-cream to-sand overflow-hidden"
    >
      <div className="absolute inset-0 opacity-[0.03]">
        <div className="absolute top-20 left-10 w-72 h-72 bg-warmBrown rounded-full blur-3xl animate-pulse" />
        <div
          className="absolute bottom-20 right-10 w-96 h-96 bg-olive rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: "1s" }}
        />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center mb-16 animate-fade-in-up">
          <div className="inline-flex items-center gap-2 bg-warmBrown/10 px-4 py-2 rounded-full mb-6">
            <Calculator className="w-5 h-5 text-warmBrown" />
            <span className="text-warmBrown font-serif text-sm">Calcula tu inversión</span>
          </div>
          <h2
            className="font-serif text-3xl sm:text-4xl md:text-5xl text-olive mb-6 animate-fade-in-up"
            style={{ animationDelay: "0.1s" }}
          >
            Calculadora de precios
          </h2>
          <p className="text-lg text-olive/80 leading-relaxed animate-fade-in-up" style={{ animationDelay: "0.2s" }}>
            Selecciona el material y la cantidad de sombreros para obtener una cotización instantánea.
          </p>
        </div>

        <div className="max-w-4xl mx-auto animate-fade-in-up" style={{ animationDelay: "0.3s" }}>
          <div className="bg-gradient-to-br from-cream to-white rounded-3xl p-8 md:p-12 shadow-2xl border border-warmBrown/10 backdrop-blur-sm">
            <div className="grid md:grid-cols-2 gap-8 mb-8">
              <div className="space-y-3 group">
                <Label htmlFor="quantity" className="text-olive font-serif text-lg flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-warmBrown" />
                  Cantidad de sombreros
                </Label>
                <Select value={quantity} onValueChange={setQuantity}>
                  <SelectTrigger
                    id="quantity"
                    className="h-14 border-2 border-olive/20 hover:border-warmBrown/40 transition-all rounded-xl bg-white shadow-sm"
                  >
                    <SelectValue placeholder="Selecciona cantidad" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="50">50–99 piezas</SelectItem>
                    <SelectItem value="100">100–150 piezas</SelectItem>
                    <SelectItem value="151">151+ piezas</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-olive/60">
                  Cantidad mínima: 50 sombreros. El precio se calcula con el mínimo del rango. ¿Buscas una sola pieza?{" "}
                  <Link href="/disena" className="underline hover:text-warmBrown">
                    Diseña tu sombrero
                  </Link>
                </p>
              </div>

              <div className="space-y-3 group">
                <Label htmlFor="material" className="text-olive font-serif text-lg flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-warmBrown" />
                  Tipo de material
                </Label>
                <Select value={material} onValueChange={setMaterial} disabled={!quantity}>
                  <SelectTrigger
                    id="material"
                    className="h-14 border-2 border-olive/20 hover:border-warmBrown/40 transition-all rounded-xl bg-white shadow-sm disabled:opacity-50"
                  >
                    <SelectValue placeholder="Selecciona material" />
                  </SelectTrigger>
                  <SelectContent>
                    {pricingData.map((m) => (
                      <SelectItem key={m.material} value={m.material}>
                        {m.material}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {!quantity && <p className="text-xs text-olive/60">Primero selecciona la cantidad</p>}
              </div>
            </div>

            {totalPrice > 0 && (
              <div className="space-y-6 pt-8 border-t-2 border-warmBrown/10 animate-fade-in">
                <div className="grid sm:grid-cols-3 gap-6">
                  <div className="bg-gradient-to-br from-olive/5 to-olive/10 rounded-2xl p-6 text-center transform hover:scale-105 transition-transform shadow-lg">
                    <p className="text-sm text-olive/60 font-serif mb-2">Precio unitario</p>
                    <p className="text-4xl font-serif text-olive font-bold">${unitPrice.toLocaleString("es-MX")}</p>
                  </div>
                  <div className="bg-gradient-to-br from-olive/5 to-olive/10 rounded-2xl p-6 text-center transform hover:scale-105 transition-transform shadow-lg">
                    <p className="text-sm text-olive/60 font-serif mb-2">Total</p>
                    <p className="text-4xl font-serif text-olive font-bold">${totalPrice.toLocaleString("es-MX")}</p>
                  </div>
                  <div className="bg-gradient-to-br from-warmBrown/10 to-warmBrown/20 rounded-2xl p-6 text-center transform hover:scale-105 transition-transform shadow-lg border-2 border-warmBrown/20">
                    <p className="text-sm text-warmBrown/80 font-serif mb-2">Anticipo 30%</p>
                    <p className="text-4xl font-serif text-warmBrown font-bold">${deposit.toLocaleString("es-MX")}</p>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-olive/5 via-warmBrown/5 to-olive/5 rounded-2xl p-6 border border-olive/10">
                  <p className="text-sm text-olive/80 leading-relaxed">
                    <strong className="font-serif text-base text-olive">Incluye:</strong> barra de servicio,
                    personalización en vivo, 3 a 4 artesanos según la cantidad, grabado básico en vivo, charms,
                    toquillas y 2 horas de servicio. Se requiere el 30% de anticipo para reservar tu fecha (con 1 mes
                    de anticipación).
                  </p>
                </div>

                <div className="text-center">
                  <Link href="/contacto">
                    <Button
                      size="lg"
                      className="bg-gradient-to-r from-warmBrown to-warmBrown/90 hover:from-warmBrown/90 hover:to-warmBrown text-cream font-serif text-base px-10 py-6 rounded-xl shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all"
                    >
                      Solicitar cotización formal
                    </Button>
                  </Link>
                </div>
              </div>
            )}

            {!totalPrice && (
              <div className="text-center py-12 animate-pulse">
                <Calculator className="w-16 h-16 text-olive/20 mx-auto mb-4" />
                <p className="text-olive/60 font-serif text-lg">
                  Selecciona la cantidad y el material para calcular el precio
                </p>
              </div>
            )}
          </div>

          <div className="mt-8 text-center animate-fade-in" style={{ animationDelay: "0.5s" }}>
            <p className="text-sm text-olive/60">
              Precios por pieza en MXN, no incluyen IVA. Horas extra y viáticos se cotizan aparte. Servicio en todo México y Estados Unidos.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
