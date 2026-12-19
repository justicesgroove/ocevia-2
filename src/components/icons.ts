import { Crown, Code, LifeBuoy, Palette, Handshake, Sparkles, Activity, BookOpen, Briefcase, CalendarDays, ClipboardList, Gift, Globe, Heart, History, Home, LayoutGrid, MessageCircle, MousePointerClick, ShieldCheck, SlidersHorizontal, Star, Store, Tag, Trophy, Users, type LucideIcon } from "lucide-react"

const map: Record<string, LucideIcon> = {
  activity: Activity, book: BookOpen, briefcase: Briefcase, calendar: CalendarDays, clipboard: ClipboardList,
  gift: Gift, globe: Globe, heart: Heart, history: History, home: Home, grid: LayoutGrid, message: MessageCircle,
  pointer: MousePointerClick, shield: ShieldCheck, sliders: SlidersHorizontal, star: Star, store: Store,
  tag: Tag, trophy: Trophy, users: Users,
  crown: Crown, code: Code, lifebuoy: LifeBuoy, palette: Palette, handshake: Handshake, sparkles: Sparkles,
}
export const icon = (name: string) => map[name] ?? Star
