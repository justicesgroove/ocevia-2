// One shared observer for every scroll reveal on the page.
let io: IntersectionObserver | null = null

export function observe(el: Element) {
  io ??= new IntersectionObserver(
    entries => entries.forEach(e => {
      if (!e.isIntersecting) return
      e.target.classList.add("rv-in")
      io!.unobserve(e.target)
    }),
    { rootMargin: "0px 0px -8% 0px" },
  )
  io.observe(el)
  return () => io?.unobserve(el)
}
