"use client"
import { useCallback, useEffect, useState } from "react"
import { AlertCircle, Bell, CheckCircle2, Loader2, Trash2 } from "lucide-react"
import { notificationLimits } from "@/config/announcements"
import { Button } from "@/components/ui/button"
import { adminApi, fmtTime } from "@/components/admin/shared"
import { SenderAvatars } from "@/components/sender-avatars"
import { cn } from "@/lib/utils"
import type { Notice, Sender } from "@/lib/notifications"

export function NotificationsPanel() {
  const [list, setList] = useState<Notice[] | null>(null)
  const [me, setMe] = useState<Sender | null>(null)
  const [text, setText] = useState("")
  const [busy, setBusy] = useState<string | null>(null)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [confirm, setConfirm] = useState<string | null>(null)

  const load = useCallback(() => { adminApi<{ notifications: Notice[]; me: Sender }>("GET", "/api/admin/notifications").then(j => { setList(j.notifications); setMe(j.me) }).catch(e => { setList([]); setMsg({ ok: false, text: e.message }) }) }, [])
  useEffect(() => { load() }, [load])

  const send = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy("send"); setMsg(null)
    try {
      const j = await adminApi<{ notification: Notice }>("POST", "/api/admin/notifications", { message: text })
      setList(x => [j.notification, ...(x ?? [])]); setText(""); setMsg({ ok: true, text: "Sent. It shows in everyone's bell on /workspaces." })
    } catch (e) { setMsg({ ok: false, text: e instanceof Error ? e.message : "Couldn't send." }) } finally { setBusy(null) }
  }
  const remove = async (n: Notice) => {
    setBusy(n.id)
    try { await adminApi("DELETE", `/api/admin/notifications/${n.id}`); setList(x => (x ?? []).filter(y => y.id !== n.id)); setConfirm(null); setMsg({ ok: true, text: "Notification removed." }) }
    catch (e) { setMsg({ ok: false, text: e instanceof Error ? e.message : "Couldn't remove." }) } finally { setBusy(null) }
  }
  const over = text.length > notificationLimits.message

  return (
    <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_1.1fr]">
      <form onSubmit={send} className="h-fit rounded-xl border bg-surface p-5">
        <h2 className="text-lg font-medium tracking-[-0.025em]">New notification</h2>
        <p className="mt-1 text-[13px] text-muted-foreground">It appears in the bell on /workspaces for everyone signed in, with your Roblox picture, Discord picture and Discord name.</p>
        <label className="mt-5 block text-[13px]">
          <span className="mb-1.5 flex justify-between text-muted-foreground"><span>Message</span><span className={over ? "text-[#f6a9b8]" : ""}>{text.length}/{notificationLimits.message}</span></span>
          <textarea value={text} onChange={e => setText(e.target.value)} rows={5} placeholder="Workspaces now support custom ranks…"
            className="w-full resize-none rounded-lg border bg-background px-3 py-2.5 text-sm leading-relaxed outline-none transition-colors placeholder:text-muted-foreground/60 focus-visible:border-brand/50 focus-visible:ring-[3px] focus-visible:ring-ring/30" />
        </label>

        <p className="mb-2 mt-5 text-xs text-muted-foreground">Preview</p>
        <div className="flex gap-3 rounded-lg border bg-popover px-3 py-3.5">
          {me ? <SenderAvatars sender={me} className="mt-0.5 size-10" /> : <span className="mt-0.5 size-10 shrink-0 rounded-xl bg-muted" />}
          <div className="min-w-0 flex-1 text-sm">
            <p className="flex items-baseline justify-between gap-3"><span className="truncate font-semibold">{me?.name ?? "You"}</span><span className="text-xs text-muted-foreground">just now</span></p>
            <p className="mt-1 whitespace-pre-line break-words text-[13px] leading-relaxed text-foreground/80">{text.trim() || "Your message shows here."}</p>
          </div>
        </div>
        {me && !me.robloxAvatar && <p className="mt-3 text-xs text-muted-foreground">No Roblox picture yet. Add yourself on the Team Management tab, using your own Discord and Roblox usernames, and it will show here.</p>}

        {msg && (
          <p role="status" className={cn("mt-4 flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-[13px]", msg.ok ? "border-brand/30 bg-brand/10" : "border-[#f2879b]/30 bg-[#f2879b]/10 text-[#f6a9b8]")}>
            {msg.ok ? <CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0 text-brand" /> : <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />}{msg.text}
          </p>
        )}
        <Button type="submit" className="mt-5 w-full" disabled={busy === "send" || !text.trim() || over}>{busy === "send" ? <Loader2 className="animate-spin" /> : <Bell aria-hidden />}Send notification</Button>
      </form>

      <section aria-labelledby="sent">
        <div className="flex items-baseline justify-between"><h2 id="sent" className="text-lg font-medium tracking-[-0.025em]">Sent</h2><span className="text-xs text-muted-foreground">{list?.length ?? 0} of {notificationLimits.active}</span></div>
        {list === null ? <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" />Loading…</p>
          : list.length === 0 ? <p className="mt-3 rounded-xl border border-dashed py-10 text-center text-sm text-muted-foreground">No notifications yet. The bell on /workspaces says everyone is caught up.</p>
          : (
            <ul className="mt-3 divide-y divide-dashed overflow-hidden rounded-xl border bg-surface">
              {list.map(n => (
                <li key={n.id} className="flex items-start gap-3.5 p-4">
                  <SenderAvatars sender={n.sender} className="size-10" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm"><span className="font-medium">{n.sender.name}</span> <span className="text-xs text-muted-foreground">· {fmtTime(n.createdAt)}</span></p>
                    <p className="mt-1 whitespace-pre-line break-words text-sm leading-relaxed text-muted-foreground">{n.message}</p>
                  </div>
                  {confirm === n.id
                    ? <Button variant="outline" className="border-[#f2879b]/40 text-[#f6a9b8] hover:bg-[#f2879b]/10" disabled={!!busy} onClick={() => remove(n)}>{busy === n.id ? <Loader2 className="animate-spin" /> : null}Remove</Button>
                    : <Button variant="ghost" size="icon" aria-label="Remove notification" onClick={() => setConfirm(n.id)} onBlur={() => setConfirm(null)}><Trash2 aria-hidden /></Button>}
                </li>
              ))}
            </ul>
          )}
      </section>
    </div>
  )
}
