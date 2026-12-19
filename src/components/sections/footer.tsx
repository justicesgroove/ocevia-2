/* eslint-disable @next/next/no-img-element */
import Link from "next/link"
import { site } from "@/config/site"

export function Footer() {
  const f = site.footer
  return (
    <footer className="px-5 py-14 sm:px-6">
      <div className="mx-auto max-w-[74rem]">
        <div className="grid gap-12 lg:grid-cols-[1fr_2.6fr]">
          <div>
            <Link href="/" className="flex items-center gap-3 font-medium"><img src={site.logo} alt="" className="size-9" />{site.name}</Link>
            <p className="mt-4 text-sm text-muted-foreground">{f.tagline}</p>
            <Link href={f.status.href} className="mt-5 inline-flex h-10 items-center rounded-full border border-border px-4 text-xs text-muted-foreground hover:text-foreground">{f.status.label}</Link>
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 md:grid-cols-5">
            {f.columns.map(col => (
              <nav key={col.title} aria-label={col.title}>
                <h3 className="text-xs font-medium">{col.title}</h3>
                <ul className="mt-3">{col.links.map(l => (
                  <li key={l.label}><Link href={l.href} className="flex min-h-9 items-center text-[13px] text-muted-foreground transition-colors hover:text-brand">{l.label}</Link></li>
                ))}</ul>
              </nav>
            ))}
          </div>
        </div>
        <div className="mt-12 flex flex-col gap-2 border-t border-border pt-7 text-xs text-muted-foreground md:flex-row md:justify-between">
          <span>{f.copyright}</span>
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1">{f.disclaimer}<Link href="/admin" className="flex min-h-6 items-center transition-colors hover:text-brand">Admin</Link></span>
        </div>
      </div>
    </footer>
  )
}
