# Ocevia admin and team page setup

1. Discord application: https://discord.com/developers/applications -> New Application.
   - OAuth2: copy Client ID and Client Secret. Under Redirects add BOTH:
     https://ocevia.cc/api/auth/discord/callback
     http://localhost:3000/api/auth/discord/callback
   - Bot: Reset Token and copy it. Turn ON "Server Members Intent". Invite the bot to your server
     (OAuth2 -> URL Generator -> scope "bot" -> open the link).
2. Server ID: Discord -> Settings -> Advanced -> Developer Mode ON, then right-click your server icon -> Copy Server ID.
3. AUTH_SECRET: run  openssl rand -base64 32  in Terminal and copy the result.
4. Storage: Vercel -> your project -> Storage -> Create/Connect "Upstash Redis" (free). It adds KV_REST_API_URL and KV_REST_API_TOKEN for you.
5. Vercel -> Settings -> Environment Variables: add AUTH_SECRET, DISCORD_CLIENT_ID, DISCORD_CLIENT_SECRET, DISCORD_GUILD_ID, DISCORD_BOT_TOKEN.
6. Redeploy:  npx vercel --prod
7. Open https://ocevia.cc/admin -> Continue with Discord. The Connections tab shows what is still missing.
