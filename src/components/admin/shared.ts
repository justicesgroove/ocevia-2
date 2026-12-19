export async function adminApi<T>(method: string, url: string, body?: unknown): Promise<T> {
  const r = await fetch(url, { method, headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined })
  if (r.status === 401) { window.location.href = "/admin/login"; throw new Error("Signed out") }
  const j = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(j.error ?? "Something went wrong.")
  return j as T
}

export const fmtTime = (t: number) => new Date(t).toLocaleString(undefined, { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" })
