import Link from "next/link"
import { Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cld } from "@/lib/cloudinary"
import { whatsappUrl } from "@/lib/site"

const points = [
  {
    title: "Diseñado contigo",
    description: "Eliges material, color, horma, toquilla y cada detalle junto a nuestros artesanos.",
  },
  {
    title: "Hecho a mano",
    description: "Una sola pieza trabajada de principio a fin, con grabado y acabados a tu gusto.",
  },
  {
    title: "Sin mínimo de piezas",
    description: "Para ti o para regalar: un sombrero único, sin necesidad de un evento.",
  },
]

export function CustomHats() {
  return (
    <section id="personalizados" className="py-20 sm:py-32 bg-olive text-cream scroll-mt-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="aspect-[4/5] rounded-3xl overflow-hidden border-4 border-warmBrown/20 shadow-2xl">
            <img
              src={cld("https://res.cloudinary.com/djmgbkarg/image/upload/v1764965215/_A739723_o8hh5c.jpg", 900)}
              alt="Sombrero Mohoveri totalmente personalizado"
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-6">
            <span className="text-warmBrown font-serif italic text-lg inline-flex items-center gap-2 bg-warmBrown/10 px-4 py-2 rounded-full">
              <Sparkles className="w-4 h-4" />
              Nuevo en el atelier
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl leading-tight">
              Tu sombrero, totalmente personalizado.
            </h2>
            <p className="text-lg text-cream/80 leading-relaxed">
              Ahora también creamos sombreros individuales. Una pieza única, hecha a tu medida y a tu estilo, con la
              misma artesanía de nuestro Hat Bar.
            </p>

            <div className="space-y-4">
              {points.map((point) => (
                <div key={point.title} className="flex items-start gap-4">
                  <div className="w-3 h-3 rounded-full bg-gradient-to-br from-warmBrown to-warmBrown/70 mt-2 flex-shrink-0" />
                  <div>
                    <h3 className="font-serif text-xl mb-1">{point.title}</h3>
                    <p className="text-cream/80 leading-relaxed">{point.description}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-4 pt-2">
              <Link href="/disena">
                <Button
                  size="lg"
                  className="bg-warmBrown hover:bg-warmBrown/90 text-cream font-serif text-base px-8 w-full sm:w-auto"
                >
                  Diseña tu sombrero
                </Button>
              </Link>
              <a
                href={whatsappUrl("Hola, me interesa un sombrero personalizado de Mohoveri.")}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button
                  size="lg"
                  variant="outline"
                  className="border-cream text-cream hover:bg-cream/10 font-serif text-base px-8 bg-transparent w-full sm:w-auto"
                >
                  Cotizar por WhatsApp
                </Button>
              </a>
            </div>
            <p className="text-sm text-cream/60">Anticipo desde $500. Entrega de 21 a 28 días según el modelo.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
