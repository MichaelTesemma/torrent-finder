export function getBrowserId(): string {
  if (typeof window === "undefined") return ""
  let id = localStorage.getItem("browserId")
  if (!id) {
    id = crypto.randomUUID()
    localStorage.setItem("browserId", id)
  }
  return id
}
