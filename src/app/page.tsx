import { home } from "@/config/details"
import { Hero } from "@/components/sections/hero"
import { Marquee } from "@/components/sections/marquee"
import { Stats } from "@/components/sections/stats"
import { Showcase } from "@/components/sections/showcase"
import { Features } from "@/components/sections/features"
import { HowItWorks } from "@/components/sections/how-it-works"
import { Faq } from "@/components/sections/faq"
import { ClosingCta } from "@/components/sections/closing-cta"

export default function Page() {
  return (<><Hero /><Marquee /><Stats /><Showcase /><Features /><HowItWorks /><Faq group="home" {...home.faq} /><ClosingCta /></>)
}
