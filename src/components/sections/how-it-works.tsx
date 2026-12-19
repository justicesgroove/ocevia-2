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
            <Reveal delay={i * 90} className="p-7 sm:p-8">
              <span className="font-mono text-sm font-medium text-brand">0{i + 1}</span>
              <h3 className="mt-10 text-xl font-bold tracking-[-0.03em]">{it.title}</h3>
              <p className="mt-2.5 leading-relaxed text-muted-foreground">{it.description}</p>
            </Reveal>
          </div>
        ))}
      </CellGrid>
    </Frame>
  )
}
