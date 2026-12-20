"use client"
import { useCallback, useEffect, useState } from "react"
import { DropdownMenu } from "radix-ui"
import { Bell } from "lucide-react"
import { SenderAvatars, ago } from "@/components/sender-avatars"
import type { Notice } from "@/lib/notifications"

const SEEN = "ocevia.notifications-seen"
const read = () => { try { return Number(localStorage.getItem(SEEN) ?? 0) || 0 } catch { return 0 } }

/** The bell on /workspaces. Shows what admins sent, newest first, with a dot until it has been opened. */
export function NotificationBell() {
  const [list, setList] = useState<Notice[] | null>(null)
  const [seen, setSeen] = useState(0)
  const [open, setOpen] = useState(false)

  const load = useCallback(() => { fetch("/api/notifications", { cache: "no-store" }).then(r => (r.ok ? r.json() : { notifications: [] })).then(j => setList(j.notifications ?? [])).catch(() => setList(l => l ?? [])) }, [])
  useEffect(() => { setSeen(read()); load(); const t = setInterval(load, 60_000); return () => clearInterval(t) }, [load])

  const unread = (list ?? []).filter(n => n.createdAt > seen).length
  const onOpen = (o: boolean) => {
    setOpen(o)
    if (o) load()
    if (!o && list?.length) { const t = Math.max(...list.map(n => n.createdAt)); try { localStorage.setItem(SEEN, String(t)) } catch {} ; setSeen(t) }
  }

  return (
    <DropdownMenu.Root open={open} onOpenChange={onOpen}>
      <DropdownMenu.Trigger aria-label={unread ? `Notifications, ${unread} new` : "Notifications"} className="relative grid size-10 place-items-center rounded-full border bg-surface/70 text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50">
        <Bell aria-hidden className="size-[18px]" />
        {unread > 0 && <span aria-hidden className="absolute -right-0.5 -top-0.5 grid min-w-[1.15rem] place-items-center rounded-full bg-brand px-1 text-[10px] font-bold leading-[1.15rem] text-black">{unread > 9 ? "9+" : unread}</span>}
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="end" sideOffset={10} className="z-50 w-[min(24rem,calc(100vw-2rem))] rounded-3xl border bg-popover p-2 text-sm shadow-[0_20px_60px_-20px_#000]">
          <p className="px-3 pb-1 pt-2.5 font-semibold">Notifications</p>
          {list === null ? <p className="px-3 pb-3 text-muted-foreground">Loading…</p>
            : list.length === 0 ? <p className="px-3 pb-3 text-muted-foreground">You&apos;re all caught up.</p>
            : (
              <ul className="max-h-[26rem] divide-y divide-white/[.06] overflow-y-auto">
                {list.map(n => (
                  <li key={n.id} className="flex gap-3 px-3 py-3.5">
                    <SenderAvatars sender={n.sender} className="mt-0.5 size-10" />
                    <div className="min-w-0 flex-1">
                      <p className="flex items-baseline justify-between gap-3"><span className="truncate font-semibold">{n.sender.name}</span><time dateTime={new Date(n.createdAt).toISOString()} className="shrink-0 text-xs text-muted-foreground">{ago(n.createdAt)}</time></p>
                      <p className="mt-1 whitespace-pre-line break-words text-[13px] leading-relaxed text-foreground/80">{n.message}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}
