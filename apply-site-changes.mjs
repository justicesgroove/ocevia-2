// Run once from the project folder:  node apply-site-changes.mjs
// Edits src/config/site.ts in place (keeping everything else you changed): removes the Explore menu and the
// Marketplace, Shops and Discovery pages, and moves Reviews under Company. Safe to run twice.
import { readFileSync, writeFileSync, existsSync, copyFileSync } from "node:fs"

const file = "src/config/site.ts"
if (!existsSync(file)) { console.error(`Can't find ${file}. Run this from the project folder (the one that contains package.json).`); process.exit(1) }
let s = readFileSync(file, "utf8")
const before = s
const notes = []
const step = (name, fn) => { const next = fn(s); if (next !== s) { s = next; notes.push("done: " + name) } else notes.push("nothing to do: " + name) }

// 1. Navigation bar
step("move Reviews into the Company menu", t => {
  if (/label: "Company"[\s\S]*?title: "Reviews"/.test(t)) return t
  const m = t.match(/^[ \t]*\{ title: "Reviews"[^\n]*\},?\n/m); if (!m) return t
  return t.replace(/(^[ \t]*\{ title: "Communities"[^\n]*\},?\n)/m, `$1${m[0].endsWith(",\n") ? m[0] : m[0].replace(/\},?\n$/, "},\n")}`)
})
step("remove the Explore menu from the nav bar", t => t.replace(/^[ \t]*\{\n[ \t]*label: "Explore",\n[ \t]*links: \[\n[\s\S]*?\n[ \t]*\],\n[ \t]*\},\n/m, ""))

// 2. Pages
step("remove the Marketplace, Shops and Discovery pages", t => t.replace(/^[ \t]*(marketplace|shops|discovery): .*\n/gm, ""))
step("unlink cards that pointed at /discovery or /marketplace", t => t.replace(/, "\/(discovery|marketplace)"\)/g, ")"))
step("file Reviews under Company", t => t.replace(/(^[ \t]*reviews: \{[^\n]*?eyebrow: )"Explore"/m, '$1"Company"'))

// 3. Footer
step("remove the Explore footer column", t => t.replace(/^[ \t]*\{ title: "Explore", links: \[[^\n]*\] \},\n/m, ""))
step("add Reviews to the Company footer column", t => /title: "Company", links: \[[^\n]*"\/reviews"/.test(t) ? t : t.replace(/(title: "Company", links: \[[^\n]*?L\("Communities", "\/communities"\), )/, '$1L("Reviews", "/reviews"), '))
step("add Pricing to the Resources footer column", t => /title: "Resources", links: \[[^\n]*"\/pricing"/.test(t) ? t : t.replace(/(title: "Resources", links: \[[^\n]*?L\("Developer API", "\/developers"\), )/, '$1L("Pricing", "/pricing"), '))

const left = [...s.matchAll(/\/(marketplace|shops|discovery)["'\s]/g)]
if (s === before) console.log("Your site.ts already has these changes.")
else { copyFileSync(file, file + ".backup"); writeFileSync(file, s); console.log("Saved. A copy of your old file is at " + file + ".backup") }
console.log(notes.join("\n"))
if (left.length) console.log("\nHeads up: " + left.length + " other mention(s) of /marketplace, /shops or /discovery remain in site.ts. Search for them and remove them if you like.")
