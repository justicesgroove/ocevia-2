"use client"
/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useState } from "react"
import { Loader2, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { adminApi, fmtTime } from "@/components/admin/shared"
import type { LogEntry } from "@/lib/types"

export function LogbookPanel() {
  const [log, setLog] = useState<LogEntry[] | null>(null)
  const [err, setErr] = useState("")
  const load = useCallback(() => { setLog(null); setErr(""); adminApi<{ log: LogEntry[] }>("GET", "/api/admin/log").then(j => setLog(j.log)).catch(e => { setErr(e.message); setLog([]) }) }, [])
  useEffect(() => { load() }, [load])
  return (
    <div className="mt-6 max-w-3xl">
      <div className="flex items-center justify-between"><p className="text-sm text-muted-foreground">Who did what, newest first. Keeps the last 500 actions.</p><Button variant="outline" onClick={load}><RefreshCw aria-hidden />Refresh</Button></div>
      {err && <p className="mt-4 text-sm text-[#f6a9b8]">{err}</p>}
      {log === null ? <p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" />Loading…</p>
        : log.length === 0 ? <p className="mt-4 rounded-xl border border-dashed py-12 text-center text-sm text-muted-foreground">Nothing has been logged yet.</p>
        : (
          <ul className="mt-4 divide-y divide-dashed overflow-hidden rounded-xl border bg-surface">
            {log.map(e => (
              <li key={e.id} className="flex items-start gap-3.5 p-4">
                {e.actor.avatar ? <img src={e.actor.avatar} alt="" className="size-8 shrink-0 rounded-full" /> : <span className="size-8 shrink-0 rounded-full bg-muted" />}
                <div className="min-w-0 flex-1">
                  <p className="text-sm"><span className="font-medium">{e.actor.name}</span> <span className="text-muted-foreground">{e.action.charAt(0).toLowerCase() + e.action.slice(1)}</span></p>
                  {e.detail && <p className="mt-0.5 break-words text-[13px] leading-relaxed text-muted-foreground">{e.detail}</p>}
                  <p className="mt-1 text-xs text-muted-foreground/70">Discord ID {e.actor.id}</p>
                </div>
                <time dateTime={new Date(e.at).toISOString()} className="shrink-0 text-right text-xs text-muted-foreground">{fmtTime(e.at)}</time>
              </li>
            ))}
          </ul>
        )}
    </div>
  )
}
