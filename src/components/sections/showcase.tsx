import { site } from "@/config/site"
import { icon } from "@/components/icons"
import { Frame, IconTile, SectionHeading, CellGrid, cell } from "@/components/frame"
import { Reveal } from "@/components/reveal"

export function Showcase() {
  const s = site.showcase
  return (
    <Frame>
      <SectionHeading eyebrow={s.eyebrow} title={s.title} description={s.description} />
      <CellGrid className="md:grid-cols-3">
        {s.callouts.map((c, i) => { const I = icon(c.icon); return (
          <div key={c.title} className={cell}>
            <Reveal delay={i * 90} className="p-7 sm:p-8">
              <IconTile><I aria-hidden /></IconTile>
              <h3 className="mt-7 text-xl font-bold tracking-[-0.03em]">{c.title}</h3>
              <p className="mt-2.5 leading-relaxed text-muted-foreground">{c.description}</p>
            </Reveal>
          </div>) })}
      </CellGrid>
      <p className="mt-8 flex items-center justify-center gap-3 text-sm text-muted-foreground">API health <span className="rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">OK</span></p>
    </Frame>
  )
}
