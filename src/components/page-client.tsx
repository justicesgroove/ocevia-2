"use client"
import Link from "next/link"
import { useState } from "react"
import { Search } from "lucide-react"
import type { PageData } from "@/config/site"
import { icon } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { CardGrid } from "@/components/cards"
import { cn } from "@/lib/utils"

const input = "w-full rounded-2xl border bg-surface px-4 text-base outline-none transition focus:border-brand/60 focus:ring-2 focus:ring-brand/20"

export function SearchGrid({ cards, iconName }: { cards: Extract<PageData, { kind: "cards" }>["cards"]; iconName: string }) {
  const [q, setQ] = useState("")
  const list = cards.filter(c => [c.title, c.description, c.meta].join(" ").toLowerCase().includes(q.trim().toLowerCase()))
  return (<>
    <div className="mb-6 flex justify-center"><label className="relative block w-full max-w-sm"><Search aria-hidden className="absolute left-4 top-3.5 size-4 text-muted-foreground" />
      <input type="search" aria-label="Search" placeholder="Search" value={q} onChange={e => setQ(e.target.value)} className={cn(input, "h-11 rounded-full pl-11")} />
    </label></div>
    <CardGrid cards={list} iconName={iconName} />
    {!list.length && <p className="py-16 text-center text-sm text-muted-foreground">No results.</p>}
  </>)
}

export function FormPanel({ form, notice, iconName }: { form: Extract<PageData, { kind: "form" }>; notice: string; iconName: string }) {
  const [sent, setSent] = useState(false)
  const I = icon(iconName)
  return (
    <div className="rounded-3xl border bg-surface p-7 sm:p-10">
      <span className="grid size-14 place-items-center rounded-2xl bg-white text-black"><I aria-hidden className="size-6" /></span>
      {/* TODO: connect to your backend or auth provider. */}
      <form className="mt-8 grid gap-5" onSubmit={e => { e.preventDefault(); setSent(true) }}>
        {form.fields.map(f => (
          <label key={f.label} className="grid gap-2 text-sm font-semibold">{f.label}
            {f.type === "textarea" ? <textarea required rows={6} className={cn(input, "py-3")} /> : <input required type={f.type} className={cn(input, "h-12")} />}
          </label>
        ))}
        <Button size="lg" className="mt-2 h-12">{form.submit}</Button>
        {sent && <p role="status" className="text-center text-sm text-brand">{notice}</p>}
      </form>
      <div className="mt-4 flex flex-col items-center">
        {form.links?.map(l => <Link key={l.href} href={l.href} className="flex min-h-10 items-center text-sm text-muted-foreground hover:text-foreground">{l.label}</Link>)}
      </div>
    </div>
  )
}
