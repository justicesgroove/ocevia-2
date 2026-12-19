import type { TeamId } from "@/lib/types"

export const teams: { id: TeamId; label: string; description: string }[] = [
  { id: "directory", label: "Directory Team", description: "The people who built Ocevia and keep the platform running." },
  { id: "management", label: "Management Team", description: "They run day to day operations, partnerships and the community." },
  { id: "crew", label: "Crew Members", description: "Moderators, support and helpers who look after every member." },
]

/** Badge catalog. `icon` is a key from components/icons.ts. Colours are Ocevia blues, violets and warm accents. */
export const badges: { id: string; label: string; icon: string; tone: string }[] = [
  { id: "DT", label: "Directory Team", icon: "crown", tone: "#e7c76a" },
  { id: "C", label: "Contractor", icon: "code", tone: "#8ea2ff" },
  { id: "MT", label: "Management Team", icon: "briefcase", tone: "#b69cff" },
  { id: "M", label: "Moderation", icon: "shield", tone: "#7fb0ff" },
  { id: "S", label: "Support", icon: "lifebuoy", tone: "#9fc4ff" },
  { id: "P", label: "Affiliate Representative", icon: "handshake", tone: "#c8a0ff" },
  { id: "E", label: "Early Supporter", icon: "sparkles", tone: "#d9c27a" },
]

export const teamPage = {
  eyebrow: "Our team",
  title: "The people behind Ocevia",
  description: "Meet the developers, managers and crew who build the platform and look after its community.",
  empty: "The team is being assembled. Check back soon.",
}

export const limits = { description: 300, badges: 6, members: 100 }

export const loginCopy = {
  title: "Administration Panel",
  subtitle: "Sign in with Discord to manage the Ocevia page.",
  button: "Continue with Discord",
  note: "Only people with Administrator access in the Ocevia Discord server can enter.",
}
