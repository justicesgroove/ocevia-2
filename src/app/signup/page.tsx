import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { UserRound } from "lucide-react"
import { accountCopy } from "@/config/account"
import { AuthCard, TermsLine } from "@/components/auth-card"
import { RobloxIcon } from "@/components/brand-icons"
import { getUserSession } from "@/lib/user-session"

export const metadata: Metadata = { title: "Sign up · Ocevia", robots: { index: false, follow: true } }
export const dynamic = "force-dynamic"

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await getUserSession()) redirect("/workspaces")
  const c = accountCopy.signup
  return (
    <AuthCard
      badge={<><UserRound aria-hidden className="size-3" />Sign up</>}
      title={<>{c.title[0]}<span className="text-brand">{c.title[1]}</span></>}
      subtitle={c.subtitle}
      button={{ label: c.button, href: "/api/auth/roblox/login", icon: <RobloxIcon className="size-[18px]" /> }}
      note={accountCopy.note} error={accountCopy.errors[(await searchParams).error ?? ""]}
      foot={<><p>{c.switchText} <Link href={c.switchHref} className="text-foreground underline underline-offset-2">{c.switchLabel}</Link></p><TermsLine /></>} />
  )
}
