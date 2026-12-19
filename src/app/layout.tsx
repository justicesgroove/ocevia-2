import type { Metadata } from "next"
import { site } from "@/config/site"
import { Nav } from "@/components/sections/nav"
import { AnnouncementBar } from "@/components/announcement-bar"
import { Footer } from "@/components/sections/footer"
import { SmoothScroll } from "@/components/smooth-scroll"
import "./globals.css"

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.meta.title,
  description: site.meta.description,
  icons: { icon: site.logo },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} /></head>
      <body>
        <div className="overflow-x-clip">
          <SmoothScroll />
          <AnnouncementBar />
          <Nav />
          <main>{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  )
}
