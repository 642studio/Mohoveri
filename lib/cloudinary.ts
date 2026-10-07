/** Adds automatic format/quality and a max width to a Cloudinary upload URL. */
export function cld(url: string, width: number) {
  return url.replace("/upload/", `/upload/f_auto,q_auto,c_limit,w_${width}/`)
}
