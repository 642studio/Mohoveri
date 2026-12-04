import type { Metadata } from "next"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { Configurador } from "@/components/configurador/configurador"

export const metadata: Metadata = {
  title: "Diseña tu sombrero - MOHOVERI Hat Atelier",
  description:
    "Diseña tu texana o sombrero personalizado paso a paso: material, color, horma, toquilla, plumas, grabado y talla. Hecho a mano en Navojoa, Sonora.",
}

export default function DisenaPage() {
  return (
    <div className="min-h-screen bg-cream">
      <Navbar />

      <section className="bg-olive text-cream pt-32 pb-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-warmBrown font-serif italic text-lg mb-4">Sombreros personalizados</p>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl mb-6 text-balance">Diseña tu sombrero</h1>
          <p className="text-lg text-cream/80 max-w-2xl mx-auto text-pretty">
            Elige cada detalle paso a paso. Al final nos envías tu diseño por WhatsApp y te confirmamos la cotización.
          </p>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <Configurador />
      </main>

      <Footer />
    </div>
  )
}
