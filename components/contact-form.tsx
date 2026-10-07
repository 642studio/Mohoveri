"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { whatsappUrl } from "@/lib/site"

const eventLabels: Record<string, string> = {
  boda: "Boda",
  quinceanera: "Quinceañera",
  corporativo: "Evento corporativo",
  cumpleanos: "Cumpleaños",
  personalizado: "Sombrero personalizado",
  otro: "Otro",
}

export function ContactForm() {
  const [formData, setFormData] = useState({
    nombre: "",
    email: "",
    telefono: "",
    evento: "",
    fecha: "",
    invitados: "",
    mensaje: "",
  })

  useEffect(() => {
    const tipo = new URLSearchParams(window.location.search).get("tipo")
    if (tipo && tipo in eventLabels) {
      setFormData((data) => ({ ...data, evento: tipo }))
    }
  }, [])

  const isCustomHat = formData.evento === "personalizado"

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const lines = [
      "Hola, quiero información de Mohoveri.",
      `Nombre: ${formData.nombre}`,
      `Correo: ${formData.email}`,
      `Teléfono: ${formData.telefono}`,
      `Me interesa: ${eventLabels[formData.evento] ?? formData.evento}`,
      !isCustomHat && formData.fecha && `Fecha del evento: ${formData.fecha}`,
      !isCustomHat && formData.invitados && `Invitados: ${formData.invitados}`,
      formData.mensaje && `Mensaje: ${formData.mensaje}`,
    ].filter(Boolean)
    window.open(whatsappUrl(lines.join("\n")), "_blank", "noopener,noreferrer")
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  return (
    <div>
      <h2 className="font-serif text-3xl text-foreground mb-6">Envíanos un mensaje</h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="nombre">Nombre completo *</Label>
          <Input
            id="nombre"
            name="nombre"
            value={formData.nombre}
            onChange={handleChange}
            required
            className="bg-sand border-warmBrown/20"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Correo electrónico *</Label>
          <Input
            id="email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            required
            className="bg-sand border-warmBrown/20"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="telefono">Teléfono *</Label>
          <Input
            id="telefono"
            name="telefono"
            type="tel"
            value={formData.telefono}
            onChange={handleChange}
            required
            className="bg-sand border-warmBrown/20"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="evento">¿Qué te interesa? *</Label>
          <select
            id="evento"
            name="evento"
            value={formData.evento}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 bg-sand border border-warmBrown/20 rounded-md text-foreground"
          >
            <option value="">Selecciona una opción</option>
            <option value="boda">Boda</option>
            <option value="quinceanera">Quinceañera</option>
            <option value="corporativo">Evento corporativo</option>
            <option value="cumpleanos">Cumpleaños</option>
            <option value="personalizado">Sombrero personalizado</option>
            <option value="otro">Otro</option>
          </select>
        </div>

        {!isCustomHat && (
          <div className="grid sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="fecha">Fecha del evento</Label>
              <Input
                id="fecha"
                name="fecha"
                type="date"
                value={formData.fecha}
                onChange={handleChange}
                className="bg-sand border-warmBrown/20"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="invitados">Número de invitados</Label>
              <Input
                id="invitados"
                name="invitados"
                type="number"
                value={formData.invitados}
                onChange={handleChange}
                placeholder="Aprox."
                className="bg-sand border-warmBrown/20"
              />
            </div>
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="mensaje">
            {isCustomHat ? "Cuéntanos qué sombrero imaginas" : "Cuéntanos sobre tu evento"}
          </Label>
          <Textarea
            id="mensaje"
            name="mensaje"
            value={formData.mensaje}
            onChange={handleChange}
            rows={5}
            placeholder={
              isCustomHat
                ? "Material, color, talla, detalles o grabado que te gustaría..."
                : "Describe tu visión, necesidades especiales, o cualquier pregunta que tengas..."
            }
            className="bg-sand border-warmBrown/20 resize-none"
          />
        </div>

        <Button type="submit" className="w-full bg-warmBrown hover:bg-warmBrown/90 text-cream font-serif text-lg py-6">
          Enviar por WhatsApp
        </Button>
        <p className="text-sm text-muted-foreground text-center">
          Se abrirá WhatsApp con tu mensaje listo para enviar.
        </p>
      </form>
    </div>
  )
}
