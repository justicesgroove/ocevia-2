import { home } from "@/config/details"
import { Frame, SectionHeading, CellGrid, cell } from "@/components/frame"
import { Reveal } from "@/components/reveal"

export function HowItWorks() {
  const s = home.steps
  return (
    <Frame>
      <SectionHeading eyebrow={s.eyebrow} title={s.title} description={s.description} />
      <CellGrid className="md:grid-cols-3">
        {s.items.map((it, i) => (
          <div key={it.title} className={cell}>
            <Reveal delay={i * 90} className="px-5 py-10 sm:px-10 md:px-7 lg:px-10 lg:py-12">
              <span className="text-5xl font-medium tracking-[-0.05em] text-brand/30 tabular-nums">0{i + 1}</span>
              <h3 className="mt-8 text-[17px] font-medium tracking-tight">{it.title}</h3>
              <p className="mt-2.5 text-[15px] leading-relaxed text-muted-foreground">{it.description}</p>
            </Reveal>
          </div>
        ))}
      </CellGrid>
    </Frame>
  )
}
