import { randomUUID } from "crypto"
import { appendLog } from "./store"
import type { Session } from "./auth"

/** Records who did what. Never blocks the action itself if the log can't be written. */
export async function audit(s: Session, action: string, detail?: string) {
  try { await appendLog({ id: randomUUID(), at: Date.now(), actor: { id: s.id, name: s.name, avatar: s.avatar }, action, detail }) } catch {}
}
