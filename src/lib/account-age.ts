/** "6 years old", "5 months old", "12 days old". */
export function accountAge(created: number | undefined, now = Date.now()): string {
  if (!created || created > now) return "Unknown"
  const a = new Date(created), b = new Date(now)
  let months = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth()
  if (b.getDate() < a.getDate()) months--
  const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"} old`
  if (months >= 12) return plural(Math.floor(months / 12), "year")
  if (months >= 1) return plural(months, "month")
  return plural(Math.max(0, Math.floor((now - created) / 864e5)), "day")
}
