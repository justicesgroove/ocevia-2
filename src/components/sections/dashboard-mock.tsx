/* eslint-disable @next/next/no-img-element */
import { Activity, CheckCircle2, CircleOff, Clock, Lock, Megaphone, MessageSquare, Shield, Users } from "lucide-react"
import { site } from "@/config/site"
import { platformStatus } from "@/config/platform"
import { loadAnnouncements } from "@/lib/announcements-live"
import { workspaceCount } from "@/lib/platform-stats"

const nav = [[Activity, "Overview"], [Shield, "Rank management"], [Lock, "Applications"], [MessageSquare, "Announcements"]] as const

/** Preview of the Ocevia dashboard. Status and uptime come from config/platform.ts, workspaces and announcements are live. */
export async function DashboardMock() {
  const [all, count] = await Promise.all([loadAnnouncements(), workspaceCount()])
  const posted = all.slice(0, 5)
  const online = platformStatus.bot.toLowerCase() === "online"
  const stats = [
    ["Status", platformStatus.bot, online ? CheckCircle2 : CircleOff, online],
    ["Workspaces", count === null ? "—" : count.toLocaleString("en-US"), Users, false],
    ["Uptime", platformStatus.uptime, Clock, false],
  ] as const
  return (
    <div className="overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#0b0b0d] text-left shadow-[0_0_180px_-60px_var(--glow)]">
      <div className="flex h-14 items-center justify-between border-b border-white/[.07] px-6">
        <div className="flex gap-2"><i className="size-3 rounded-full bg-[#c4545b]/80" /><i className="size-3 rounded-full bg-[#c9a24e]/80" /><i className="size-3 rounded-full bg-brand/80" /></div>
        <span className="text-[15px] font-bold tracking-tight">ocevia</span>
      </div>
      <div className="grid md:grid-cols-[17rem_1fr]">
        <div className="hidden border-r border-white/[.07] p-5 md:block md:min-h-[26rem]">
          <div className="flex items-center gap-3">
            <img src={site.logo} alt="" className="size-11 rounded-full border border-white/10" />
            <div className="min-w-0"><p className="truncate text-[15px] font-bold tracking-tight">Ocevia Dashboard</p><p className="truncate text-xs text-muted-foreground">Your community, your control.</p></div>
          </div>
          <div className="mt-5 space-y-2.5">
            {nav.map(([I, label], i) => (
              <div key={label} className={`flex h-12 items-center gap-3 rounded-full border px-4 text-[15px] ${i === 0 ? "border-white/15 bg-white/[.07] text-foreground" : "border-white/[.07] bg-white/[.025] text-muted-foreground"}`}><I className="size-[18px]" />{label}</div>
            ))}
          </div>
        </div>
        <div className="p-4 sm:p-5">
          <div className="grid gap-3 sm:grid-cols-3">
            {stats.map(([label, value, I, ok]) => (
              <div key={label} className="rounded-3xl border border-white/[.08] bg-[#111113] p-5">
                <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">{label}<I className={`size-4 ${ok ? "text-brand" : ""}`} /></div>
                <p className="mt-3 text-[1.7rem] font-extrabold tracking-[-0.04em]">{value}</p>
              </div>
            ))}
          </div>
          <div className="mt-3 rounded-3xl border border-white/[.08] bg-[#0f0f11] p-5">
            <div className="flex items-start justify-between gap-4">
              <div><p className="font-bold tracking-tight">Announcements</p><p className="mt-0.5 text-[13px] text-muted-foreground">Latest announcements posted from our team will appear here.</p></div>
              <span className="shrink-0 rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-xs font-medium text-brand">Live</span>
            </div>
            {posted.length ? (
              <ul className="mt-5 space-y-2.5">
                {posted.map(a => (
                  <li key={a.id} className="flex items-start gap-3.5 rounded-2xl border border-white/[.08] bg-black/40 p-4">
                    {a.author.avatar ? <img src={a.author.avatar} alt="" className="size-9 shrink-0 rounded-full object-cover" /> : <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white/[.07]"><Megaphone className="size-4 text-brand" /></span>}
                    <div className="min-w-0 flex-1">
                      <p className="flex items-baseline justify-between gap-3 text-sm"><span className="truncate font-semibold">{a.author.name}</span><time dateTime={new Date(a.createdAt).toISOString()} className="shrink-0 text-xs text-muted-foreground">{new Date(a.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })}</time></p>
                      <p className="mt-1 break-words text-[14px] leading-relaxed text-foreground/80">{a.message}</p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-5 grid place-items-center rounded-2xl border border-dashed border-white/10 bg-black/40 px-6 py-12 text-center">
                <Megaphone className="size-9 text-muted-foreground/70" strokeWidth={1.4} />
                <p className="mt-4 text-lg font-semibold tracking-tight text-foreground/85">No announcements yet</p>
                <p className="mt-1 text-sm text-muted-foreground">Announcements posted from our team will appear here.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
