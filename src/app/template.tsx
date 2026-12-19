// A template remounts on every navigation, so the page eases in each time.
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>
}
