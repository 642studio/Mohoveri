import type { Metadata } from "next"
import Link from "next/link"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { ModelosGallery } from "@/components/modelos-gallery"

export const metadata: Metadata = {
  title: "Modelos - MOHOVERI Hat Atelier",
  description:
    "Texanas personalizables y sombreros para Hat Bar en gamuza, vini-piel, paja, palma fina y lona. Hechos a mano en Navojoa, Sonora.",
}

export default function ModelosPage() {
  return (
    <div className="min-h-screen bg-cream">
      <Navbar />

      <section className="bg-olive text-cream pt-32 pb-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-warmBrown font-serif italic text-lg mb-4">Atelier</p>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl mb-6 text-balance">Nuestros modelos</h1>
          <p className="text-lg text-cream/80 max-w-2xl mx-auto text-pretty">
            Algunos de los sombreros que hacemos. Las texanas se personalizan pieza por pieza; los demás materiales
            son los que llevamos al Hat Bar.
          </p>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <ModelosGallery />

        <div className="mt-16 rounded-3xl bg-sand p-8 sm:p-12 text-center">
          <h2 className="font-serif text-3xl text-olive mb-3">¿No ves el que buscas?</h2>
          <p className="text-olive/70 max-w-xl mx-auto mb-6">
            Diseña tu sombrero desde cero: material, color, horma, toquilla, plumas y grabado.
          </p>
          <Link
            href="/disena"
            className="inline-flex items-center justify-center rounded-md bg-warmBrown hover:bg-warmBrown/90 text-cream font-serif text-base h-12 px-8 transition-colors"
          >
            Diseña tu sombrero
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  )
}
