import { env } from "./env"
import { docGet, docSet } from "./store"

const NS = "platform"

/* ---------- the official Ocevia bot ---------- */
export type BotStatus = "Online" | "Restarting" | "Offline"
type Beat = { status: "online" | "restarting" | "offline"; at: number }
const ONLINE_FOR = 150_000 // the bot reports every minute, so 2.5 minutes of silence means it is down
const RESTART_FOR = 10 * 60_000 // "Restarting" is believed for 10 minutes, then it counts as Offline

export const recordHeartbeat = (status: Beat["status"]) => docSet(NS, "bot", { status, at: Date.now() } satisfies Beat)

export async function botStatus(): Promise<{ status: BotStatus; at?: number }> {
  try {
    const b = await docGet<Beat>(NS, "bot")
    if (!b) return { status: "Offline" }
    const age = Date.now() - b.at
    if (b.status === "online" && age < ONLINE_FOR) return { status: "Online", at: b.at }
    if (b.status === "restarting" && age < RESTART_FOR) return { status: "Restarting", at: b.at }
    return { status: "Offline", at: b.at }
  } catch { return { status: "Offline" } }
}

/* ---------- Better Stack status page ---------- */
export type Banner = { id: string; title: string; level: "critical" | "warning" | "info"; url: string; more: number }

type Attr = Record<string, unknown>
type Obj = { id: string; type: string; attributes?: Attr }
type Page = { data?: Obj; included?: Obj[] }

const memo = { at: 0, page: null as Page | null }
/** The status page's public JSON (address + "/index.json"). No key needed. Remembered for 30 seconds. */
async function statusPage(): Promise<Page | null> {
  const base = env.statusPageUrl(); if (!base) return null
  if (memo.page && Date.now() - memo.at < 30_000) return memo.page
  try {
    const r = await fetch(`${base}/index.json`, { cache: "no-store", signal: AbortSignal.timeout(5000) })
    if (!r.ok) throw new Error(String(r.status))
    memo.page = (await r.json()) as Page; memo.at = Date.now()
  } catch { /* keep the last good copy, if any */ }
  return memo.page
}
const low = (v: unknown) => String(v ?? "").toLowerCase()
const time = (v: unknown) => { const t = Date.parse(String(v ?? "")); return Number.isFinite(t) ? t : null }

/** What the bar at the top of the site should say. Null when everything is fine. */
export async function statusBanner(): Promise<Banner | null> {
  const page = await statusPage(); if (!page) return null
  const base = env.statusPageUrl(), now = Date.now(), soon = now + 24 * 3_600_000
  const items: { id: string; title: string; level: Banner["level"]; weight: number }[] = []
  for (const o of page.included ?? []) {
    if (o.type !== "status_report") continue
    const a = o.attributes ?? {}, state = low(a.aggregate_state), kind = low(a.report_type)
    const start = time(a.starts_at), end = time(a.ends_at)
    if (state === "resolved" || state === "operational") continue
    if (end !== null && end < now) continue
    if (kind === "maintenance") {
      if (start !== null && start > soon) continue
      const running = start === null || start <= now
      items.push({ id: `${o.id}:${state}`, title: running ? `Maintenance in progress: ${a.title}` : `Scheduled maintenance: ${a.title}`, level: "info", weight: 1 })
    } else if (start === null || start <= now) {
      items.push({ id: `${o.id}:${state}`, title: String(a.title ?? "Service issue"), level: state === "downtime" ? "critical" : "warning", weight: state === "downtime" ? 3 : 2 })
    }
  }
  items.sort((x, y) => y.weight - x.weight)
  if (!items.length) {
    // The monitors can see a problem before anyone writes a report.
    const state = low(page.data?.attributes?.aggregate_state)
    if (state === "downtime" || state === "degraded" || state === "maintenance")
      return { id: `page:${state}`, title: state === "downtime" ? "Some Ocevia systems are down" : state === "degraded" ? "Some Ocevia systems are slower than usual" : "Maintenance in progress", level: state === "downtime" ? "critical" : state === "degraded" ? "warning" : "info", url: base, more: 0 }
    return null
  }
  return { ...items[0], url: base, more: items.length - 1 }
}

/** Uptime shown on the status page, averaged across everything it monitors. Null when unknown. */
export async function uptime30d(): Promise<string | null> {
  const page = await statusPage(); if (!page) return null
  const vals = (page.included ?? []).filter(o => o.type === "status_page_resource" && low(o.attributes?.status) !== "not_monitored").map(o => Number(o.attributes?.availability)).filter(n => Number.isFinite(n) && n >= 0 && n <= 100)
  if (!vals.length) return null
  const avg = vals.reduce((x, y) => x + y, 0) / vals.length
  return `${(Math.floor(avg * 100) / 100).toFixed(2)}%`
}
