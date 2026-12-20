// Paste this into the Ocevia Discord bot (Node 18+). It tells the website the bot is alive,
// so the home page can show Online, Restarting or Offline.
//
// The bot's own environment needs:  BOT_API_SECRET  (the same value you set in Vercel)
const SITE = "https://ocevia.cc"
const SECRET = process.env.BOT_API_SECRET

const beat = status =>
  fetch(`${SITE}/api/bot/heartbeat`, {
    method: "POST",
    headers: { Authorization: `Bearer ${SECRET}`, "Content-Type": "application/json" },
    body: JSON.stringify({ status }), // "online" | "restarting" | "offline"
  }).catch(() => {})

// 1) When the bot has logged in to Discord, say "online" now and then once a minute.
//    (With discord.js this goes inside client.once("ready", ...))
beat("online")
setInterval(() => beat("online"), 60_000)

// 2) When the bot is told to stop for a restart or update, say so first.
process.on("SIGTERM", async () => { await beat("restarting"); process.exit(0) })
process.on("SIGINT", async () => { await beat("offline"); process.exit(0) })
