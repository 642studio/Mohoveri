import type { ReactNode } from "react"
import Link from "next/link"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

const faqs: { question: string; answer: ReactNode }[] = [
  {
    question: "¿Qué incluye el Hat Bar?",
    answer:
      "Barra de servicio, personalización en vivo, de 3 a 4 artesanos según la cantidad, grabado básico en vivo, charms, toquillas y 2 horas de servicio.",
  },
  {
    question: "¿Hay mínimo de piezas?",
    answer: "Sí, el mínimo para el Hat Bar es de 50 sombreros. El precio por pieza baja a partir de 100 y de 151 piezas.",
  },
  {
    question: "¿Con cuánta anticipación debo reservar?",
    answer: "Recomendamos reservar con al menos 1 mes de anticipación. La fecha se aparta con un anticipo del 30%.",
  },
  {
    question: "¿Puedo agregar horas extra?",
    answer: "Sí. Las horas extra se cotizan según tu evento.",
  },
  {
    question: "¿Los precios incluyen viáticos?",
    answer: "No. Los viáticos se cotizan según la ciudad y la distancia. Damos servicio en todo México y Estados Unidos.",
  },
  {
    question: "¿Pueden facturar?",
    answer: "Sí. En caso de requerir factura, se suma el IVA.",
  },
  {
    question: "¿Qué pasa si cancelo o cambio la fecha?",
    answer:
      "Si cancelas con menos de 2 semanas de anticipación no hay reembolso; solo se puede cambiar la fecha. Con 3 días o menos no hay reembolso de ningún tipo. Los cambios de fecha dependen de la disponibilidad y pueden tener un costo extra.",
  },
  {
    question: "¿Puedo pedir un solo sombrero?",
    answer: (
      <>
        Sí. Hacemos texanas y sombreros individuales totalmente personalizados: eliges material, color, horma,
        toquilla, plumas y grabado.{" "}
        <Link href="/disena" className="underline hover:text-warmBrown">
          Diseña el tuyo aquí
        </Link>
        .
      </>
    ),
  },
  {
    question: "¿Aceptan cambios o devoluciones?",
    answer:
      "Los productos personalizados no tienen cambio ni devolución. Los modelos en stock solo tienen cambio de talla, y el envío corre por cuenta del cliente.",
  },
  {
    question: "¿Puedo pedir colores especiales?",
    answer: "Sí, podemos cotizar materiales y tonos específicos.",
  },
]

export function FAQ() {
  return (
    <section id="faq" className="py-20 sm:py-32 bg-cream">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl text-olive mb-6">Preguntas frecuentes.</h2>
        </div>

        <Accordion type="single" collapsible className="space-y-4">
          {faqs.map((faq, index) => (
            <AccordionItem key={index} value={`item-${index}`} className="bg-sand rounded-lg px-6 border-none">
              <AccordionTrigger className="font-serif text-left text-olive hover:no-underline py-6">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="text-olive/80 pb-6">{faq.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  )
}
