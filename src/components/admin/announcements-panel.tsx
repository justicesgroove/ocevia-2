"use client"
/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useState } from "react"
import { AlertCircle, CheckCircle2, Loader2, Megaphone, Trash2 } from "lucide-react"
import { announcementLimits } from "@/config/announcements"
import { Button } from "@/components/ui/button"
import { adminApi, fmtTime } from "@/components/admin/shared"
import { cn } from "@/lib/utils"
import type { Announcement } from "@/lib/types"
import type { Session } from "@/lib/auth"

export function AnnouncementsPanel({ session }: { session: Session }) {
  const [list, setList] = useState<Announcement[] | null>(null)
  const [text, setText] = useState("")
  const [busy, setBusy] = useState<string | null>(null)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [confirm, setConfirm] = useState<string | null>(null)

  const load = useCallback(() => { adminApi<{ announcements: Announcement[] }>("GET", "/api/admin/announcements").then(j => setList(j.announcements)).catch(e => { setList([]); setMsg({ ok: false, text: e.message }) }) }, [])
  useEffect(() => { load() }, [load])

  const post = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy("post"); setMsg(null)
    try {
      const j = await adminApi<{ announcement: Announcement }>("POST", "/api/admin/announcements", { message: text })
      setList(x => [j.announcement, ...(x ?? [])]); setText(""); setMsg({ ok: true, text: "Announcement is live on every page." })
    } catch (e) { setMsg({ ok: false, text: e instanceof Error ? e.message : "Couldn't post." }) } finally { setBusy(null) }
  }
  const remove = async (a: Announcement) => {
    setBusy(a.id)
    try { await adminApi("DELETE", `/api/admin/announcements/${a.id}`); setList(x => (x ?? []).filter(y => y.id !== a.id)); setConfirm(null); setMsg({ ok: true, text: "Announcement removed." }) }
    catch (e) { setMsg({ ok: false, text: e instanceof Error ? e.message : "Couldn't remove." }) } finally { setBusy(null) }
  }
  const over = text.length > announcementLimits.message

  return (
    <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_1.1fr]">
      <form onSubmit={post} className="h-fit rounded-xl border bg-surface p-5">
        <h2 className="text-lg font-medium tracking-[-0.025em]">New announcement</h2>
        <p className="mt-1 text-[13px] text-muted-foreground">It appears above the menu on every page, with your Discord name and picture, until you remove it.</p>
        <label className="mt-5 block text-[13px]">
          <span className="mb-1.5 flex justify-between text-muted-foreground"><span>Message</span><span className={over ? "text-[#f6a9b8]" : ""}>{text.length}/{announcementLimits.message}</span></span>
          <textarea value={text} onChange={e => setText(e.target.value)} rows={4} placeholder="Our support will be closed over the holidays…"
            className="w-full resize-none rounded-lg border bg-background px-3 py-2.5 text-sm leading-relaxed outline-none transition-colors placeholder:text-muted-foreground/60 focus-visible:border-brand/50 focus-visible:ring-[3px] focus-visible:ring-ring/30" />
        </label>

        <p className="mb-2 mt-5 text-xs text-muted-foreground">Preview</p>
        <div className="overflow-hidden rounded-lg border border-brand/20 bg-primary/55 px-3 py-2.5">
          <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-[12.5px] leading-snug">
            {session.avatar ? <img src={session.avatar} alt="" className="size-5 rounded-full" /> : <Megaphone aria-hidden className="size-4 text-brand" />}
            <span className="font-medium">{session.name}</span><span aria-hidden className="text-muted-foreground/50">·</span>
            <span className="text-foreground/80">{text.trim() || "Your message shows here."}</span>
          </p>
        </div>

        {msg && (
          <p role="status" className={cn("mt-4 flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-[13px]", msg.ok ? "border-brand/30 bg-brand/10" : "border-[#f2879b]/30 bg-[#f2879b]/10 text-[#f6a9b8]")}>
            {msg.ok ? <CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0 text-brand" /> : <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />}{msg.text}
          </p>
        )}
        <Button type="submit" className="mt-5 w-full" disabled={busy === "post" || !text.trim() || over}>{busy === "post" ? <Loader2 className="animate-spin" /> : <Megaphone aria-hidden />}Post announcement</Button>
      </form>

      <section aria-labelledby="live">
        <div className="flex items-baseline justify-between"><h2 id="live" className="text-lg font-medium tracking-[-0.025em]">Live now</h2><span className="text-xs text-muted-foreground">{list?.length ?? 0} of {announcementLimits.active}</span></div>
        {list === null ? <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" />Loading…</p>
          : list.length === 0 ? <p className="mt-3 rounded-xl border border-dashed py-10 text-center text-sm text-muted-foreground">Nothing is live. The site shows no banner.</p>
          : (
            <ul className="mt-3 divide-y divide-dashed overflow-hidden rounded-xl border bg-surface">
              {list.map(a => (
                <li key={a.id} className="flex items-start gap-3.5 p-4">
                  {a.author.avatar ? <img src={a.author.avatar} alt="" className="size-8 shrink-0 rounded-full" /> : <span className="size-8 shrink-0 rounded-full bg-muted" />}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm"><span className="font-medium">{a.author.name}</span> <span className="text-xs text-muted-foreground">· {fmtTime(a.createdAt)}</span></p>
                    <p className="mt-1 break-words text-sm leading-relaxed text-muted-foreground">{a.message}</p>
                  </div>
                  {confirm === a.id
                    ? <Button variant="outline" className="border-[#f2879b]/40 text-[#f6a9b8] hover:bg-[#f2879b]/10" disabled={!!busy} onClick={() => remove(a)}>{busy === a.id ? <Loader2 className="animate-spin" /> : null}Remove</Button>
                    : <Button variant="ghost" size="icon" aria-label="Remove announcement" onClick={() => setConfirm(a.id)} onBlur={() => setConfirm(null)}><Trash2 aria-hidden /></Button>}
                </li>
              ))}
            </ul>
          )}
      </section>
    </div>
  )
}
