import Link from "next/link"
import { site } from "@/config/site"
import { Frame, Badge } from "@/components/frame"
import { Button } from "@/components/ui/button"

const rise = "animate-in fade-in slide-in-from-bottom-4 fill-mode-both duration-700 motion-reduce:animate-none"

export function Hero() {
  const h = site.hero
  return (
    <Frame innerClassName="relative isolate flex min-h-[34rem] flex-col items-center justify-center overflow-hidden px-5 py-24 text-center sm:px-10 md:min-h-[39rem]">
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(70%_55%_at_50%_105%,var(--primary)_0%,transparent_72%)]" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-36 overflow-hidden">
        <svg viewBox="0 0 2880 160" preserveAspectRatio="none" className="h-full w-[200%] animate-marquee text-brand [--marquee-duration:38s] motion-reduce:animate-none">
          {[0, 1, 2].map(i => <path key={i} fill="none" stroke="currentColor" strokeDasharray="5 6" strokeOpacity={0.24 - i * 0.06} d={`M0 ${55 + i * 38}C240 ${5 + i * 38} 480 ${105 + i * 38} 720 ${55 + i * 38}S1200 ${5 + i * 38} 1440 ${55 + i * 38}S1920 ${105 + i * 38} 2160 ${55 + i * 38}S2640 ${5 + i * 38} 2880 ${55 + i * 38}`} />)}
        </svg>
      </div>
      <div className="hero-drift flex flex-col items-center">
      <div className={rise}><Badge>{h.badge}</Badge></div>
      <h1 className={`${rise} delay-100 mt-7 max-w-4xl text-balance text-[2.75rem] font-medium leading-[1.04] tracking-[-0.05em] sm:text-6xl lg:text-[4.5rem]`}>
        {h.title} <span className="text-brand">{h.highlight}</span>
      </h1>
      <p className={`${rise} delay-200 mt-7 max-w-[34rem] text-pretty text-[17px] leading-relaxed text-muted-foreground`}>{h.description}</p>
      <div className={`${rise} delay-300 mt-9 flex w-full flex-col gap-3 sm:w-auto sm:flex-row`}>
        <Button asChild size="lg" className="h-11 px-5"><Link href={h.primary.href}>{h.primary.label}</Link></Button>
        <Button asChild size="lg" variant="secondary" className="h-11 px-5"><Link href={h.secondary.href}>{h.secondary.label}</Link></Button>
      </div>
      <p className={`${rise} delay-500 mt-5 text-[13px] text-muted-foreground`}>{h.note}</p>
      </div>
    </Frame>
  )
}
