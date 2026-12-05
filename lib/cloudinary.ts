/**
 * Las fotos vivían en Cloudinary, pero la cuenta dejó de servir transformaciones (401 "Unknown customer"),
 * así que se copiaron a /public/images/fotos como webp de 1400 px. Esta función traduce la URL de
 * Cloudinary a la copia local; el ancho queda solo como referencia.
 */
export function cld(url: string, _width?: number) {
  if (!url.includes("res.cloudinary.com")) return url
  const name = url.split("/").pop()!.replace(/\.\w+$/, "")
  return `/images/fotos/${name}.webp`
}
