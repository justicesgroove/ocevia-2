import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { pages, site } from "@/config/site"
import { legalPages } from "@/config/legal"
import { PageView } from "@/components/page-view"

type Props = { params: Promise<{ slug: string[] }> }
export const dynamicParams = false
export function generateStaticParams() {
  // /team has its own page (src/app/team) that shows the live roster
  return Object.keys(pages).filter(k => !["team", "login", "signup"].includes(k)).map(path => ({ slug: path.split("/") }))
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const key = (await params).slug.join("/")
  const p = legalPages[key] ?? pages[key]
  return p ? { title: `${p.title} · ${site.name}`, description: p.description } : {}
}
export default async function Page({ params }: Props) {
  const path = (await params).slug.join("/")
  const p = legalPages[path] ?? pages[path]
  if (!p) notFound()
  return <PageView page={p} path={"/" + path} />
}
