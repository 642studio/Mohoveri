import type { Metadata } from "next"
import { Configurador } from "@/components/configurador/configurador"

export const metadata: Metadata = {
  title: "Diseña tu sombrero - MOHOVERI Hat Atelier",
  description:
    "Diseña tu texana o sombrero personalizado en 3D: material, color, horma, toquilla, plumas, grabado y talla. Hecho a mano en Navojoa, Sonora.",
}

export default function DisenaPage() {
  return (
    <main>
      <h1 className="sr-only">Diseña tu sombrero</h1>
      <Configurador />
    </main>
  )
}
