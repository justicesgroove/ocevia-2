import Link from "next/link"
import { site } from "@/config/site"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  const n = site.notFound
  return (
    <section className="flex min-h-[80svh] flex-col items-center justify-center bg-[radial-gradient(60%_50%_at_50%_40%,var(--primary)_0%,transparent_70%)] px-5 py-32 text-center">
      <p className="text-8xl font-extrabold tracking-[-0.06em]">{n.code}</p>
      <h1 className="mt-6 text-3xl font-extrabold tracking-[-0.04em]">{n.title}</h1>
      <p className="mt-4 text-muted-foreground">{n.description}</p>
      <Button asChild size="lg" className="mt-8 h-12 px-8"><Link href={n.cta.href}>{n.cta.label}</Link></Button>
    </section>
  )
}
