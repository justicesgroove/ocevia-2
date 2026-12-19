// Full text of the Terms of Service and Privacy Policy. These replace the short drafts in site.ts.
// Blank line = new paragraph. Lines starting with "- " become bullet points.
import type { PageData } from "@/config/site"

const doc = (title: string, sections: [string, string][]): PageData => ({
  kind: "prose",
  eyebrow: "Legal",
  title,
  description: "Effective December 17, 2026.",
  sections: sections.map(([heading, body]) => ({ heading, body })),
})

const terms = doc("Terms of Service", [
  ["1. Agreement", `These Terms of Service ("Terms") are an agreement between you and Ocevia ("Ocevia", "we", "us"). They apply when you visit ocevia.cc or use anything we offer there, including workspaces, activity tracking, sessions and leave, moderation tools, the Discord bot, applications, ranking, the marketplace, shops and discovery (together, the "Services").

By creating an account or using the Services you agree to these Terms and to our Privacy Policy. If you don't agree, please don't use the Services.

Ocevia is an independent product. We are not affiliated with, endorsed by or sponsored by Roblox Corporation or Discord Inc.`],
  ["2. Who can use Ocevia", `You must be at least 13 years old to use the Services. If you are under the age of majority where you live, you may use the Services only with the permission of a parent or guardian who agrees to these Terms for you.

You must also follow the rules of the platforms Ocevia works with, including the Roblox Terms of Use and Community Standards and the Discord Terms of Service and Community Guidelines. If Roblox or Discord restricts your account, some Services may stop working for you.`],
  ["3. Your account", `You agree to give accurate information when you sign up and to keep it up to date. You are responsible for keeping your sign-in details secure and for everything that happens under your account. Tell us promptly if you think someone else has accessed it.

You may not share an account between people, or create an account for someone else without their permission.`],
  ["4. Workspaces and community owners", `A workspace is run by the person or people who created it ("community owners") and the staff they add. Community owners decide who joins their workspace, what permissions each role has, and how their community is managed.

If you connect a Roblox group or Discord server to Ocevia, you confirm that you have the authority to do so. You are responsible for the staff you invite, the permissions you give them, and the actions taken in your workspace, such as bans, rank changes, applications and moderation decisions.

Ocevia provides tools. Decisions made with those tools are made by community owners and their staff, not by Ocevia, and we are not responsible for them.`],
  ["5. Acceptable use", `You agree not to use the Services to:\n\n- break any law or the rights of anyone else\n- break the Roblox or Discord rules mentioned above\n- harass, threaten, exploit or endanger others, especially children\n- collect or publish people's personal information to stalk, expose or target them\n- upload malware or anything designed to damage or disrupt a service\n- scrape, probe, overload or try to get around the security or permissions of the Services\n- pretend to be another person, group or staff member\n- use bots or automation to abuse Ocevia, Roblox or Discord\n\nWe may investigate suspected violations and remove content or restrict access where we think it is needed to protect people or the Services.`],
  ["6. Moderation records and player information", `Community owners and staff can record information about members, such as moderation cases, notes, bans, appeals, applications and activity. You agree to use those tools fairly and lawfully, to record only what you need, and to handle other people's information as described in our Privacy Policy.

If you are a member of a community and want to question a moderation decision, start with the community's own appeal process. Ocevia does not decide appeals on behalf of communities.`],
  ["7. Marketplace, shops and purchases", `The marketplace and shops let creators offer products to other communities. Sellers are responsible for their listings, for having the rights to what they sell, and for describing it accurately. Our Seller Terms apply to sellers in addition to these Terms.

Prices, fees and any taxes are shown before you pay. Purchases made with Robux are processed by Roblox and are subject to Roblox's terms. Purchases made with money are processed by third-party payment providers. Refunds and cancellations are handled as described at checkout and in the Seller Terms, and as required by law.`],
  ["8. Plans and billing", `Ocevia offers a free plan and may offer paid plans. What each plan includes is described on our pricing page. Where a plan is paid, you agree to pay the price shown when you subscribe, and your subscription renews until you cancel it. You can cancel at any time and your plan continues until the end of the period you have paid for.

We may change prices or plan features. We will give notice before a change affects a paid subscription you already have.`],
  ["9. Your content", `You keep ownership of the content you put into the Services, such as workspace settings, listings, form answers and messages ("Your Content"). You give Ocevia a limited, worldwide, non-exclusive licence to host, store, process and display Your Content only as needed to run and improve the Services and to provide them to you and the people you share them with.

You are responsible for Your Content and confirm that you have the right to use it. The Services, our name, logo and design belong to Ocevia, and these Terms don't give you any ownership of them.`],
  ["10. Third-party services", `The Services work with Roblox, Discord and other third-party services. We don't control them and aren't responsible for their availability, changes or policies. If a third party changes how it works or limits our access, parts of the Services may change or stop working.`],
  ["11. Availability and changes", `We work to keep Ocevia running but can't promise it will always be available or error-free. We may add, change or remove features, and we may carry out maintenance that causes short interruptions.`],
  ["12. Suspension and ending your use", `You can stop using Ocevia at any time and ask us to delete your account through our contact page.

We may suspend or end your access if you break these Terms, if we need to protect people or the Services, or if we are required to by law. Where it is reasonable, we will tell you why. Sections that by their nature should continue after your access ends, such as those on ownership, disclaimers and liability, will continue.`],
  ["13. Disclaimers", `The Services are provided "as is" and "as available". To the fullest extent the law allows, we do not promise that the Services will meet your needs, be uninterrupted or be free of errors, and we disclaim all warranties, whether express or implied, including those of merchantability, fitness for a particular purpose and non-infringement.`],
  ["14. Limit of liability", `To the fullest extent the law allows, Ocevia will not be liable for indirect, incidental, special, consequential or punitive damages, or for lost profits, data or goodwill, arising from your use of the Services. Our total liability for any claim relating to the Services will not be more than the greater of the amount you paid us in the 12 months before the claim or 50 US dollars.

Nothing in these Terms limits liability that can't be limited by law, and some places don't allow certain limits, so parts of this section may not apply to you.`],
  ["15. Indemnity", `You agree to cover the reasonable costs of claims brought against Ocevia by a third party that arise from Your Content, your misuse of the Services, or your breach of these Terms, to the extent the law allows.`],
  ["16. Changes to these Terms", `We may update these Terms from time to time. When we make a material change we will post the new version here with a new effective date and, where appropriate, tell you by email or in the Services. If you keep using the Services after a change takes effect, you accept the updated Terms.`],
  ["17. Governing law", `These Terms are governed by the laws that apply where Ocevia is operated, without regard to conflict-of-law rules. If part of these Terms can't be enforced, the rest still applies. If we don't enforce something right away, that doesn't mean we give up the right to do so later.`],
  ["18. Contact", `Questions about these Terms? Reach us through the contact page at ocevia.cc/contact.`],
])

const privacy = doc("Privacy Policy", [
  ["1. Overview", `This Privacy Policy explains what personal information Ocevia ("Ocevia", "we", "us") collects, how we use it, who we share it with, and the choices you have. It applies to ocevia.cc and to the services we offer there, including workspaces, activity tracking, sessions, moderation, the Discord bot, applications, ranking, the marketplace and discovery (the "Services").

Please read it together with our Terms of Service.`],
  ["2. Information we collect", `Information you give us:\n\n- Account details, such as your email address, display name and sign-in credentials\n- Information you put into forms, such as feedback, contact messages, appeals and applications\n- Listings, orders and other details if you use the marketplace or a shop\n- Anything you tell us when you contact support\n\nInformation from Roblox and Discord when you connect them:\n\n- From Roblox: your username and user ID, avatar, group membership and ranks, and, for communities that use activity tracking, play sessions in connected experiences (such as when you join and leave and how long you play)\n- From Discord: your user ID, username, and the servers and roles you have when you link your account or when our bot is in your server\n\nInformation created in a workspace by community owners and staff:\n\n- Moderation cases, notes, bans and appeal decisions\n- Session schedules, attendance and leave requests\n- Application answers, scores and outcomes\n- Rank changes and the reason for them\n\nInformation collected automatically:\n\n- Your IP address, browser and device type, pages visited and timestamps\n- Security and error logs\n- Cookies and similar technologies, described below`],
  ["3. How we use information", `We use personal information to:\n\n- provide, run and maintain the Services, including signing you in and applying ranks and roles\n- show community staff the information their role allows them to see\n- process purchases and send you receipts and service messages\n- keep the Services secure, prevent abuse and enforce our Terms\n- respond to your questions and requests\n- understand how the Services are used so we can fix problems and improve them\n- meet our legal obligations`],
  ["4. Who we share it with", `We share personal information only in these ways:\n\n- With community owners and staff. A community's staff can see information about its members that their role allows, such as Roblox profile details, activity and moderation history.\n- With service providers who help us run Ocevia, such as hosting, database, email and payment providers. They may use the information only to provide their service to us.\n- With Roblox and Discord when a feature needs it, for example to change a rank or assign a role.\n- With authorities or other parties when the law requires it, or when we need to protect the safety of people or the Services.\n- With a buyer or successor if Ocevia is involved in a merger, sale or similar change, and we will tell you if that changes how your information is handled.\n- With anyone else when you ask us to or give consent.\n\nWe do not sell your personal information, and we do not share it for advertising across other companies' websites.`],
  ["5. Communities and their records", `Community owners decide what they record about their members and are responsible for how they use it. Ocevia provides the tools and stores the information for them. If you have a question about a moderation record, a ban or an application in a particular community, contact that community first. You can also contact us and we will help where we can.`],
  ["6. Information that is public", `Some pages, such as discovery, shops and community listings, show information that community owners and sellers choose to publish, for example a community's name and icon, member counts, and shop listings. Please don't put private information in anything that will be shown publicly.`],
  ["7. Children and teens", `Many people who play on Roblox are young. Ocevia is not intended for children under 13 and we do not knowingly collect personal information from them. If you believe a child under 13 has given us information, contact us and we will delete it.

Community owners who manage communities with younger members should collect only what they need and handle it carefully. Staff should never use Ocevia to ask for or store a child's contact details, home address or other private information.`],
  ["8. Cookies", `We use cookies and similar technologies that are needed for the Services to work, such as keeping you signed in and remembering your settings. We do not currently use advertising cookies. If we add analytics or other non-essential cookies, we will update this policy and, where the law requires, ask for your consent first.`],
  ["9. How long we keep information", `We keep personal information for as long as your account is active or as long as we need it to provide the Services. Moderation and audit records are kept so that community owners can maintain a fair and accurate history, until the community removes them or the account they belong to is deleted. Security logs are kept for a limited time.

When information is no longer needed we delete it or make it anonymous, unless we have to keep it for legal reasons.`],
  ["10. Security", `We use reasonable technical and organizational measures to protect personal information, including access controls and encrypted connections. No online service can be completely secure, so we can't guarantee absolute security. Please use a strong, unique password and keep it private.`],
  ["11. Your choices and rights", `You can ask us to:\n\n- give you a copy of the personal information we hold about you\n- correct information that is wrong\n- delete your account and the personal information we can delete\n- limit or stop some of our uses of your information\n- give you your information in a portable format\n\nDepending on where you live, including the European Economic Area, the United Kingdom and California, you may have legal rights over your personal information, and you may complain to your local data protection authority. Where we rely on your consent, you can withdraw it at any time. Where the law requires us to have a legal basis for using your information, we rely on providing the Services you asked for, our legitimate interests in running and securing them, your consent, and legal obligations.\n\nTo make a request, use the contact page. We may ask you to confirm who you are first, and we won't treat you differently for using your rights.`],
  ["12. International transfers", `Ocevia and its service providers may process information in countries other than where you live, including the United States. Where the law requires, we use appropriate safeguards for these transfers.`],
  ["13. Other websites and services", `The Services link to and work with Roblox, Discord and other third parties. Their handling of your information is covered by their own privacy policies, not this one.`],
  ["14. Changes to this policy", `We may update this policy from time to time. We will post the new version here with a new effective date and, if the change is significant, tell you by email or in the Services.`],
  ["15. Contact", `Questions or requests about your privacy? Reach us through the contact page at ocevia.cc/contact.`],
])

export const legalPages: Record<string, PageData> = { terms, privacy }
