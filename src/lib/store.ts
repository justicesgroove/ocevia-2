import { promises as fs } from "fs"
import path from "path"
import { env } from "./env"
import type { Member } from "./types"

const KEY = "ocevia:team"
const FILE = path.join(process.cwd(), ".next", "ocevia-dev-team.json")

export const storageKind = (): "kv" | "file" | "none" =>
  env.kvUrl() && env.kvToken() ? "kv" : env.fileStore() ? "file" : "none"

async function kv<T>(cmd: (string | number)[]): Promise<T> {
  const r = await fetch(env.kvUrl(), {
    method: "POST", headers: { Authorization: `Bearer ${env.kvToken()}`, "Content-Type": "application/json" },
    body: JSON.stringify(cmd), signal: AbortSignal.timeout(8000),
  })
  if (!r.ok) throw new Error(`Storage ${r.status}`)
  const j = (await r.json()) as { result: T; error?: string }
  if (j.error) throw new Error(j.error)
  return j.result
}

async function readFile(): Promise<Record<string, Member>> {
  try { return JSON.parse(await fs.readFile(FILE, "utf8")) } catch { return {} }
}
async function writeFile(all: Record<string, Member>) {
  await fs.mkdir(path.dirname(FILE), { recursive: true })
  await fs.writeFile(FILE, JSON.stringify(all))
}

export async function listMembers(): Promise<Member[]> {
  const kind = storageKind()
  let all: Member[] = []
  if (kind === "kv") {
    const flat = (await kv<string[]>(["HGETALL", KEY])) ?? []
    for (let i = 1; i < flat.length; i += 2) { try { all.push(JSON.parse(flat[i])) } catch {} }
  } else if (kind === "file") all = Object.values(await readFile())
  return all.sort((a, b) => a.order - b.order || a.createdAt - b.createdAt)
}

export async function saveMember(m: Member) {
  const kind = storageKind()
  if (kind === "kv") await kv(["HSET", KEY, m.id, JSON.stringify(m)])
  else if (kind === "file") { const a = await readFile(); a[m.id] = m; await writeFile(a) }
  else throw new Error("Storage isn't connected yet. Add Upstash Redis in Vercel (see the Connections tab).")
}

export async function saveMany(ms: Member[]) { for (const m of ms) await saveMember(m) }

export async function deleteMember(id: string) {
  const kind = storageKind()
  if (kind === "kv") await kv(["HDEL", KEY, id])
  else if (kind === "file") { const a = await readFile(); delete a[id]; await writeFile(a) }
  else throw new Error("Storage isn't connected yet.")
}

export async function pingStorage() {
  if (storageKind() === "kv") await kv(["PING"])
}

/* ---------- announcements (hash) and logbook (list) ---------- */
import type { Announcement, LogEntry } from "./types"
const A_KEY = "ocevia:announcements"
const L_KEY = "ocevia:log"
const DATA_FILE = path.join(process.cwd(), ".next", "ocevia-dev-data.json")
type Data = { announcements: Record<string, Announcement>; log: LogEntry[]; docs: Record<string, Record<string, unknown>> }
async function readData(): Promise<Data> {
  try { return { announcements: {}, log: [], docs: {}, ...JSON.parse(await fs.readFile(DATA_FILE, "utf8")) } } catch { return { announcements: {}, log: [], docs: {} } }
}
async function writeData(d: Data) { await fs.mkdir(path.dirname(DATA_FILE), { recursive: true }); await fs.writeFile(DATA_FILE, JSON.stringify(d)) }

export async function listAnnouncements(): Promise<Announcement[]> {
  const kind = storageKind()
  let all: Announcement[] = []
  if (kind === "kv") {
    const flat = (await kv<string[]>(["HGETALL", A_KEY])) ?? []
    for (let i = 1; i < flat.length; i += 2) { try { all.push(JSON.parse(flat[i])) } catch {} }
  } else if (kind === "file") all = Object.values((await readData()).announcements)
  return all.sort((a, b) => b.createdAt - a.createdAt)
}
export async function saveAnnouncement(a: Announcement) {
  const kind = storageKind()
  if (kind === "kv") await kv(["HSET", A_KEY, a.id, JSON.stringify(a)])
  else if (kind === "file") { const d = await readData(); d.announcements[a.id] = a; await writeData(d) }
  else throw new Error("Storage isn't connected yet. Add Upstash Redis in Vercel (see the Connections tab).")
}
export async function deleteAnnouncement(id: string) {
  const kind = storageKind()
  if (kind === "kv") await kv(["HDEL", A_KEY, id])
  else if (kind === "file") { const d = await readData(); delete d.announcements[id]; await writeData(d) }
  else throw new Error("Storage isn't connected yet.")
}

const LOG_MAX = 500
export async function appendLog(e: LogEntry) {
  const kind = storageKind()
  if (kind === "kv") { await kv(["LPUSH", L_KEY, JSON.stringify(e)]); await kv(["LTRIM", L_KEY, 0, LOG_MAX - 1]) }
  else if (kind === "file") { const d = await readData(); d.log = [e, ...d.log].slice(0, LOG_MAX); await writeData(d) }
}
export async function listLog(limit = 200): Promise<LogEntry[]> {
  const kind = storageKind()
  if (kind === "kv") return ((await kv<string[]>(["LRANGE", L_KEY, 0, limit - 1])) ?? []).flatMap(s => { try { return [JSON.parse(s) as LogEntry] } catch { return [] } })
  if (kind === "file") return (await readData()).log.slice(0, limit)
  return []
}

/* ---------- generic documents (workspaces, cached Discord servers) ---------- */
const DOC = (ns: string) => `ocevia:doc:${ns}`
export async function docAll<T>(ns: string): Promise<T[]> {
  const kind = storageKind()
  if (kind === "kv") {
    const flat = (await kv<string[]>(["HGETALL", DOC(ns)])) ?? [], out: T[] = []
    for (let i = 1; i < flat.length; i += 2) { try { out.push(JSON.parse(flat[i])) } catch {} }
    return out
  }
  if (kind === "file") return Object.values((await readData()).docs[ns] ?? {}) as T[]
  return []
}
export async function docGet<T>(ns: string, id: string): Promise<T | null> {
  const kind = storageKind()
  if (kind === "kv") { const v = await kv<string | null>(["HGET", DOC(ns), id]); try { return v ? (JSON.parse(v) as T) : null } catch { return null } }
  if (kind === "file") return ((await readData()).docs[ns]?.[id] as T | undefined) ?? null
  return null
}
export async function docSet(ns: string, id: string, v: unknown) {
  const kind = storageKind()
  if (kind === "kv") await kv(["HSET", DOC(ns), id, JSON.stringify(v)])
  else if (kind === "file") { const d = await readData(); (d.docs[ns] ??= {})[id] = v; await writeData(d) }
  else throw new Error("Storage isn't connected yet.")
}
export async function docDel(ns: string, id: string) {
  const kind = storageKind()
  if (kind === "kv") await kv(["HDEL", DOC(ns), id])
  else if (kind === "file") { const d = await readData(); delete d.docs[ns]?.[id]; await writeData(d) }
  else throw new Error("Storage isn't connected yet.")
}
