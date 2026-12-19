import Link from "next/link"
import { ArrowUpRight, ChevronRight } from "lucide-react"
import { site } from "@/config/site"
import { icon } from "@/components/icons"
import { Frame, SectionHeading, CellGrid, cell } from "@/components/frame"
import { Reveal } from "@/components/reveal"
import { cn } from "@/lib/utils"

export function Features() {
  const f = site.features
  return (
    <Frame>
      <SectionHeading eyebrow={f.eyebrow} title={f.title} />
      <CellGrid className="md:grid-cols-2 lg:grid-cols-3">
        {f.items.map((item, i) => { const I = icon(item.icon); return (
          <Link key={item.title} href={item.href} className={cn(cell, "group relative transition-colors duration-300 hover:bg-[var(--cell-hover)]")}>
            <span aria-hidden className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-brand transition-transform duration-500 group-hover:scale-x-100" />
            <Reveal delay={(i % 3) * 80} className="flex h-full min-h-64 flex-col px-5 py-9 sm:px-10">
              <div className="flex items-start justify-between">
                <span className="grid size-10 place-items-center rounded-lg border text-brand transition-colors duration-300 group-hover:border-brand/40 group-hover:bg-primary"><I aria-hidden className="size-[18px]" /></span>
                <ArrowUpRight aria-hidden className="size-4 text-muted-foreground opacity-0 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" />
              </div>
              <h3 className="mt-auto pt-10 text-[17px] font-medium tracking-tight">{item.title}</h3>
              <p className="mt-2.5 text-[15px] leading-relaxed text-muted-foreground">{item.description}</p>
            </Reveal>
          </Link>) })}
      </CellGrid>
      <div className="border-t px-5 py-6 sm:px-10">
        <Link href={f.cta.href} className="group inline-flex min-h-11 items-center gap-1.5 text-[15px] font-medium">{f.cta.label}<ChevronRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1" /></Link>
      </div>
    </Frame>
  )
}
