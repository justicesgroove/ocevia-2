import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { site } from "@/config/site"
import { Badge, display } from "@/components/frame"
import { Button } from "@/components/ui/button"
import { DashboardMock } from "@/components/sections/dashboard-mock"

const rise = "animate-in fade-in slide-in-from-bottom-4 fill-mode-both duration-700 motion-reduce:animate-none"

export function Hero() {
  const h = site.hero
  return (
    <section className="relative isolate overflow-hidden px-4 pb-24 pt-16 sm:px-6 md:pb-32 md:pt-24">
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-[44rem] bg-[radial-gradient(55%_55%_at_50%_100%,var(--primary)_0%,transparent_72%)] opacity-90" />
      <div className="hero-drift mx-auto flex max-w-[62rem] flex-col items-center text-center">
        <div className={rise}><Badge dot>{h.badge}</Badge></div>
        <h1 className={`${rise} ${display} delay-100 mt-8 text-[clamp(3.1rem,9.5vw,6.4rem)]`}>{h.title} {h.highlight}</h1>
        <p className={`${rise} delay-200 mt-8 max-w-[40rem] text-pretty text-lg leading-relaxed text-muted-foreground md:text-xl`}>{h.description}</p>
        <div className={`${rise} delay-300 mt-10 flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row`}>
          <Button asChild size="lg" className="h-14 w-full px-8 text-base sm:w-auto"><Link href={h.primary.href}>{h.primary.label}<ArrowRight aria-hidden /></Link></Button>
          <Button asChild size="lg" variant="secondary" className="h-14 w-full px-8 text-base sm:w-auto"><Link href={h.secondary.href}>{h.secondary.label}</Link></Button>
        </div>
        <p className={`${rise} delay-500 mt-5 text-[13px] text-muted-foreground`}>{h.note}</p>
      </div>
      <div className="rise-in mx-auto mt-16 max-w-[62rem] md:mt-20"><DashboardMock /></div>
    </section>
  )
}
