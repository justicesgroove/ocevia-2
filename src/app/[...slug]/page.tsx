import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { pages, site } from "@/config/site"
import { legalPages } from "@/config/legal"
import { PageView } from "@/components/page-view"

type Props = { params: Promise<{ slug: string[] }> }
export const dynamicParams = false
export function generateStaticParams() {
  return Object.keys(pages).map(path => ({ slug: path.split("/") }))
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
