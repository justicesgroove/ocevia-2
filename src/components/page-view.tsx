import Link from "next/link"
import { Check } from "lucide-react"
import { site, type PageData } from "@/config/site"
import { productDetails } from "@/config/details"
import { Button } from "@/components/ui/button"
import { Frame, Badge, SectionHeading, CellGrid, cell, display } from "@/components/frame"
import { icon } from "@/components/icons"
import { Reveal } from "@/components/reveal"
import { CardGrid } from "@/components/cards"
import { SearchGrid, FormPanel } from "@/components/page-client"
import { Faq } from "@/components/sections/faq"
import { ClosingCta } from "@/components/sections/closing-cta"
import { cn } from "@/lib/utils"

const rise = "animate-in fade-in slide-in-from-bottom-3 fill-mode-both duration-700 motion-reduce:animate-none"
function Body({ text }: { text: string }) {
  return (
    <div className="mt-3 max-w-2xl space-y-4 leading-relaxed text-muted-foreground">
      {text.split("\n\n").map((b, i) => b.startsWith("- ")
        ? <ul key={i} className="list-disc space-y-2 pl-5 marker:text-brand/60">{b.split("\n").map(li => <li key={li}>{li.replace(/^- /, "")}</li>)}</ul>
        : <p key={i}>{b}</p>)}
    </div>
  )
}
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-")

function iconName(page: PageData, path: string) {
  for (const n of site.nav.items) if ("links" in n && n.links) { const l = n.links.find(l => l.href === path); if (l) return l.icon }
  return ({ Product: "grid", Explore: "globe", Company: "users", Docs: "book", Legal: "shield", Pricing: "tag", Resources: "message", Account: "users" } as Record<string, string>)[page.eyebrow] ?? "star"
}

function Header({ page, icn }: { page: PageData; icn: string }) {
  const note = "note" in page ? page.note : undefined
  const I = icon(icn)
  return (
    <section className="relative isolate px-4 pb-14 pt-16 text-center sm:px-6 md:pb-20 md:pt-24">
      <div aria-hidden className="absolute inset-x-0 -top-20 -z-10 h-[38rem] bg-[radial-gradient(45%_60%_at_85%_0%,var(--primary)_0%,transparent_70%)] opacity-70" />
      <div className="mx-auto max-w-[58rem]">
        <div className={rise}><Badge icon={<I />}>{page.eyebrow}</Badge></div>
        <h1 className={cn(rise, display, "delay-100 mt-7 text-[clamp(2.8rem,8vw,5.4rem)] leading-[0.98]")}>{page.title}</h1>
        <p className={cn(rise, "delay-200 mx-auto mt-7 max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground md:text-xl")}>{page.description}</p>
        {note && <p className="mx-auto mt-8 w-fit max-w-xl rounded-full border border-brand/20 bg-primary/30 px-4 py-2 text-xs leading-relaxed text-brand">{note}</p>}
      </div>
    </section>
  )
}

export function PageView({ page, path }: { page: PageData; path: string }) {
  const d = productDetails[path.slice(1)]
  const icn = iconName(page, path)
  return (
    <>
      <Header page={page} icn={icn} />
      {page.kind === "cards" && <Frame>{page.search ? <SearchGrid key={path} cards={page.cards} iconName={icn} /> : <CardGrid cards={page.cards} iconName={icn} />}</Frame>}
      {page.kind === "form" && <Frame className="pb-24" innerClassName="max-w-[34rem]"><FormPanel form={page} notice={site.formNotice} iconName={icn} /></Frame>}
      {page.kind === "prose" && (
        <Frame innerClassName="grid max-w-[60rem] gap-6 lg:grid-cols-[13rem_minmax(0,1fr)]">
          <aside className="hidden lg:block">
            <nav aria-label="On this page" data-lenis-prevent className="sticky top-28 max-h-[calc(100svh-9rem)] overflow-y-auto">
              <p className="px-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">On this page</p>
              <ul className="mt-3">{page.sections.map(s => <li key={s.heading}><a href={`#${slug(s.heading)}`} className="flex min-h-9 items-center rounded-full px-3 text-[13px] text-muted-foreground transition-colors hover:bg-white/[.06] hover:text-foreground">{s.heading}</a></li>)}</ul>
            </nav>
          </aside>
          <article className="space-y-4">
            {page.sections.map(s => <div key={s.heading} id={slug(s.heading)} className={cn(cell, "scroll-mt-28 p-7 sm:p-9")}><Reveal><h2 className="text-xl font-bold tracking-[-0.03em]">{s.heading}</h2><Body text={s.body} /></Reveal></div>)}
          </article>
        </Frame>
      )}
      {page.kind === "pricing" && (
        <Frame innerClassName="grid gap-4 lg:grid-cols-3">
          {page.plans.map((p, i) => (
            <div key={p.name} className={cn("relative overflow-hidden rounded-3xl border bg-surface", p.featured && "border-brand/35 bg-gradient-to-b from-primary/80 to-surface")}>
              <Reveal delay={i * 90} className="flex h-full flex-col p-7 sm:p-8">
                <h2 className="text-lg font-bold tracking-tight">{p.name}</h2>
                <p className="mt-2 text-sm text-muted-foreground">{p.description}</p>
                <p className="mt-8 text-5xl font-extrabold tracking-[-0.05em]">{p.price}<span className="ml-2 text-sm font-medium tracking-normal text-muted-foreground">/ month</span></p>
                <Button asChild size="lg" variant={p.featured ? "default" : "secondary"} className="mt-8 h-12"><Link href="/signup">Choose {p.name}</Link></Button>
                <ul className="mt-9 space-y-3.5 border-t border-white/[.07] pt-8 text-sm">{p.features.map(f => <li key={f} className="flex gap-3"><Check aria-hidden className="size-5 shrink-0 text-brand" />{f}</li>)}</ul>
              </Reveal>
            </div>
          ))}
        </Frame>
      )}
      {d && (<>
        <Frame>
          <SectionHeading eyebrow="In detail" title="What you get." />
          <CellGrid className="md:grid-cols-2">
            {d.points.map((p, i) => (
              <div key={p.title} className={cell}>
                <Reveal delay={(i % 2) * 90} className="flex gap-4 p-7 sm:p-8">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white text-black"><Check aria-hidden className="size-4" /></span>
                  <div><h3 className="text-lg font-bold tracking-[-0.025em]">{p.title}</h3><p className="mt-2 leading-relaxed text-muted-foreground">{p.description}</p></div>
                </Reveal>
              </div>
            ))}
          </CellGrid>
        </Frame>
        <Faq group={path} eyebrow="Questions" title="Common questions." items={d.faq} />
      </>)}
      {(page.kind === "pricing" || page.eyebrow === "Product") && <ClosingCta />}
    </>
  )
}
