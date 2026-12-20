import type { Metadata } from "next"
import { unstable_cache } from "next/cache"
import { Crown, Heart, Shield, Users } from "lucide-react"
import { site } from "@/config/site"
import { teamPage, teams } from "@/config/team"
import { Badge, CellGrid, Frame, cell, display } from "@/components/frame"
import { Reveal, RevealText } from "@/components/reveal"
import { TeamCard } from "@/components/team-card"
import { listMembers } from "@/lib/store"
import { freshMembers } from "@/lib/live-profiles"
import { ClosingCta } from "@/components/sections/closing-cta"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: `Team · ${site.name}`, description: teamPage.description }
// Refreshes within 5 minutes on its own, and instantly when an admin saves a change.
export const revalidate = 300

const load = unstable_cache(async () => { try { return await freshMembers(await listMembers()) } catch { return [] } }, ["team-members"], { tags: ["team"], revalidate: 300 })
const rise = "animate-in fade-in slide-in-from-bottom-3 fill-mode-both duration-700 motion-reduce:animate-none"
const glyph = { directory: Crown, management: Shield, crew: Heart } as const

export default async function TeamPage() {
  const all = await load()
  return (
    <>
      <section className="relative isolate px-4 pb-8 pt-16 text-center sm:px-6 md:pt-24">
        <div aria-hidden className="absolute inset-x-0 -top-20 -z-10 h-[38rem] bg-[radial-gradient(45%_60%_at_85%_0%,var(--primary)_0%,transparent_70%)] opacity-70" />
        <div className="mx-auto max-w-[58rem]">
          <div className={rise}><Badge icon={<Users />}>{teamPage.eyebrow}</Badge></div>
          <h1 className={cn(rise, display, "delay-100 mt-7 text-[clamp(2.8rem,8vw,5.4rem)] leading-[0.98]")}>{teamPage.title}</h1>
          <p className={cn(rise, "delay-200 mx-auto mt-7 max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground md:text-xl")}>{teamPage.description}</p>
        </div>
      </section>

      {teams.map(t => {
        const people = all.filter(m => m.team === t.id), G = glyph[t.id]
        return (
          <Frame key={t.id} className="pt-16 md:pt-20">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.28em] text-muted-foreground"><G aria-hidden className="size-4" />{t.id}</p>
                <h2 className={cn(display, "mt-3 text-4xl md:text-[3.2rem] leading-[1]")}><RevealText>{t.label}</RevealText></h2>
                <p className="mt-3 max-w-xl text-muted-foreground">{t.description}</p>
              </div>
              <span className="w-fit rounded-full border border-white/10 bg-white/[.04] px-3.5 py-1.5 font-mono text-[13px] font-medium">{people.length} {people.length === 1 ? "member" : "members"}</span>
            </div>
            {people.length === 0 ? (
              <div className="mt-8 grid place-items-center rounded-3xl border border-dashed bg-surface/50 px-6 py-16 text-center">
                <Users aria-hidden className="size-9 text-muted-foreground/60" strokeWidth={1.4} />
                <p className="mt-4 text-lg font-semibold tracking-tight text-foreground/85">No {t.label.toLowerCase()} yet.</p>
                <p className="mt-1 text-sm text-muted-foreground">{teamPage.empty}</p>
              </div>
            ) : (
              <CellGrid className="mt-8 md:grid-cols-2 lg:grid-cols-3">
                {people.map((m, i) => <Reveal key={m.id} delay={(i % 3) * 70} className={cell}><TeamCard m={m} /></Reveal>)}
              </CellGrid>
            )}
          </Frame>
        )
      })}
      <ClosingCta />
    </>
  )
}
