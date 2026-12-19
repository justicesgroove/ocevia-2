"use client"
import { useEffect, useState } from "react"
import type { Account } from "@/lib/user-session"

type State = { loaded: boolean; account: Account | null }
let cache: State = { loaded: false, account: null }
let inflight: Promise<void> | null = null
const subs = new Set<(s: State) => void>()

function load() {
  inflight ??= fetch("/api/me", { cache: "no-store" }).then(r => r.json()).then(j => { cache = { loaded: true, account: j.account ?? null } }).catch(() => { cache = { loaded: true, account: null } }).finally(() => { inflight = null; subs.forEach(f => f(cache)) })
}

/** The signed-in guest, fetched once per page load so the pages themselves can stay static. */
export function useAccount(): State {
  const [s, set] = useState(cache)
  useEffect(() => { subs.add(set); if (!cache.loaded) load(); else set(cache); return () => { subs.delete(set) } }, [])
  return s
}
