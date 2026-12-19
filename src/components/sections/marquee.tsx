/* eslint-disable @next/next/no-img-element */
import { site } from "@/config/site"

export function Marquee() {
  const m = site.marquee
  return (
    <section className="mt-24 md:mt-32">
      <p className="px-4 text-center text-[15px] text-muted-foreground">{m.label}</p>
      <div className="group mt-8 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)] motion-reduce:overflow-x-auto">
        <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused] motion-reduce:animate-none" style={{ "--marquee-duration": `${m.secondsPerLoop}s` } as React.CSSProperties}>
          {[0, 1].map(copy => (
            <ul key={copy} aria-hidden={copy === 1} className="flex shrink-0 gap-3 pr-3">
              {m.items.map((item, i) => (
                <li key={i} className="flex min-w-52 items-center gap-3 rounded-full border bg-surface py-2 pl-2 pr-7 transition-colors hover:border-white/20">
                  <img src={item.image} alt="" className="size-11 rounded-full object-cover" />
                  <span className="whitespace-nowrap leading-tight"><span className="block text-sm font-semibold">{item.name}</span><span className="mt-0.5 block text-xs text-muted-foreground">{item.members}</span></span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  )
}
