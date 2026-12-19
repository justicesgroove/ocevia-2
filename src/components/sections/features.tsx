import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { site } from "@/config/site"
import { icon } from "@/components/icons"
import { Frame, IconTile, SectionHeading, CellGrid, cell } from "@/components/frame"
import { Reveal } from "@/components/reveal"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function Features() {
  const f = site.features
  return (
    <Frame>
      <SectionHeading eyebrow={f.eyebrow} title={f.title} />
      <CellGrid className="md:grid-cols-2 lg:grid-cols-3">
        {f.items.map((item, i) => { const I = icon(item.icon); return (
          <Link key={item.title} href={item.href} className={cn(cell, "group transition-all duration-300 hover:-translate-y-0.5 hover:border-white/20 hover:bg-[var(--cell-hover)]")}>
            <Reveal delay={(i % 3) * 80} className="flex h-full min-h-64 flex-col p-7 sm:p-8">
              <div className="flex items-start justify-between">
                <IconTile><I aria-hidden /></IconTile>
                <ArrowUpRight aria-hidden className="size-5 text-muted-foreground opacity-0 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" />
              </div>
              <h3 className="mt-auto pt-10 text-xl font-bold tracking-[-0.03em]">{item.title}</h3>
              <p className="mt-2.5 leading-relaxed text-muted-foreground">{item.description}</p>
            </Reveal>
          </Link>) })}
      </CellGrid>
      <div className="mt-10 flex justify-center"><Button asChild variant="outline" size="lg"><Link href={f.cta.href}>{f.cta.label}</Link></Button></div>
    </Frame>
  )
}
