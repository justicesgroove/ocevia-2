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
