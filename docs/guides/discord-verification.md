---
title: "How to Set Up Verification on Discord (2026 Guide)"
description: Add verification to a Discord server step by step. Discord's verification levels and Rules Screening, a verify channel, an unverified role and a bot.
faq:
  - q: How do I add verification to my Discord server?
    a: First set Discord's own verification level and, on a Community server, Rules Screening. Then create a verification channel that everyone can see, hide your other channels from @everyone, and give access through a Verified role. A verification bot hands out that role once a member passes its check, for example a captcha or a code sent to their school or work email.
  - q: How do I make a verification channel on Discord?
    a: Create a text channel such as #verify at the top of your server. Let @everyone view it but turn off Send Messages, so it only holds the verification message. Post your bot's verification button there, for EmailVerify with /setup or /button. Then hide every other channel from @everyone and allow it for the Verified role.
  - q: What do Discord's verification levels do?
    a: They set what a member's Discord account must meet before it can send messages in your server. Low needs a verified email on the Discord account, Medium needs that account to be older than five minutes, High also needs ten minutes of membership in your server, and Highest needs a verified phone number. They check the Discord account, not who the person is.
  - q: Do I need a bot for Discord verification?
    a: Not for basic spam protection. Discord's verification levels and Rules Screening cost nothing and need no bot. You need a bot when you want a check Discord doesn't do, such as a captcha against raid scripts or proof that a member has an email address at your university or company.
  - q: How do I get verified in a Discord server as a member?
    a: Look for a channel named verify, verification, rules or start-here and follow the instructions there. Usually you click a button and complete the bot's check, such as a captcha or a code sent to your email address. If you can't see any channel at all, the server may want you to accept its rules first or verify the email or phone number on your Discord account.
---

# How to set up verification on Discord

Verification on Discord means new members pass a check before they can see or use your server. There are two layers. **Discord's own settings** check the member's Discord account, and they're built in and free. **A verification bot** adds a check Discord doesn't make, such as a captcha or a code sent to a school or work email address.

This guide sets up both, in the order that works: Discord's settings first, then a verification channel and roles, then the bot.

<p class="ev-vs-note">Updated 18 December 2026. Discord renames and moves settings between app versions. If a menu below has a different name in your app, the setting itself is usually still there.</p>

## The short version { #steps }

1. **Set a verification level** in Server Settings, so brand-new or unverified Discord accounts can't post right away.
2. **Turn on Rules Screening** if your server is a Community server, so members accept your rules first.
3. **Create a Verified role** and, if you want one, an Unverified role.
4. **Create a verification channel** that everyone can see but nobody can write in.
5. **Hide your other channels** from `@everyone` and open them to the Verified role.
6. **Add a verification bot** that gives the Verified role when someone passes its check.
7. **Test it with a second account** before you announce it.

Each step is explained below.

---

## Step 1: Set Discord's verification level { #verification-level }

The verification level decides what a member's Discord account needs before it can send messages or DMs in your server. You find it in **Server Settings**, in the safety or moderation section (**Safety Setup** in current versions of the app).

| Level | What the member's account needs |
|---|---|
| **None** | Nothing. Anyone can chat right away. |
| **Low** | A verified email address on their Discord account. |
| **Medium** | Low, and a Discord account older than five minutes. |
| **High** | Medium, and membership in your server for more than ten minutes. |
| **Highest** | A verified phone number on their Discord account. |

A verified phone number on the account satisfies every level. **Medium** or **High** is a sensible default for most public servers: it stops accounts made a minute ago from posting, and it costs real members almost nothing.

What the levels don't do: they check the Discord account, not the person. The email in question is whatever address the member signed up to Discord with, which can be any free address. A verification level can't keep your server to students or employees.

## Step 2: Turn on Rules Screening (Community servers) { #rules-screening }

If your server is set up as a **Community server**, Discord offers **Rules Screening** (earlier called Membership Screening). New members must read and agree to your server rules, up to 16 of them, before they can talk, react or send DMs in your server.

Community servers also get **Onboarding**, where new members answer a few questions and receive channels or roles based on their answers. That's useful for sorting people by interest. Note that every answer is self-declared: anyone can pick "I'm a student", so onboarding roles shouldn't unlock anything private.

You don't need a Community server to use the rest of this guide.

## Step 3: Create the roles { #roles }

Verification works through roles. A bot can't let someone "into" a server; it gives them a role, and your channel permissions decide what that role can see.

- **Verified**: given to every member who passes verification. This is the role that opens your channels.
- **Unverified** (optional): given to every new member when they join and removed when they verify. Useful when you want to deny something explicitly, or see at a glance who hasn't verified yet.

Create them in **Server Settings → Roles**. One rule matters more than any other here: **the bot's own role must sit above every role it hands out.** Discord doesn't let a bot assign a role ranked above its own, and this is the most common reason verification "does nothing". Drag the bot's role up after you invite it.

With EmailVerify you can skip this step: `/setup` creates the Verified and Unverified roles below the bot's role for you.

## Step 4: Make a verification channel { #verification-channel }

The verification channel is the one place a new member can see before they're verified. To make one:

1. Create a text channel, for example `#verify` or `#start-here`, and drag it to the top of the channel list.
2. Open **Edit Channel → Permissions**. For `@everyone`, allow **View Channel** and **Read Message History**, and turn **Send Messages** off. The channel only needs to hold the verification message.
3. Write one or two lines about why you verify and what members should do. People click a button more readily when they know what it's for.
4. Post the bot's verification message in it (step 6).

On the mobile app the steps are the same: long-press the server name or channel, then open the channel's settings and its permissions.

## Step 5: Hide everything else until people verify { #lock-channels }

A role on its own hides nothing. The server is only gated once your other channels are closed to `@everyone` and open to the Verified role. Do this per **category**, because channels inside a category follow its permissions unless they have their own:

1. Right-click a category → **Edit Category** → **Permissions**.
2. On `@everyone`, turn **View Channel** off.
3. Add the **Verified** role and turn **View Channel** on.
4. Repeat for each category. Leave the verification channel (and, if you like, a rules channel) visible to `@everyone`.

This also applies to members who joined before you set it up: they lose access until they verify. Tell them in an announcement first.

Check the result with **View Server As Role** in **Server Settings → Roles**: pick `@everyone` and you should see only the verification channel.

## Step 6: Add a verification bot { #bot }

Pick the bot by what you need to know about a member, because verification bots check different things:

| You want to… | Use | Members prove that… |
|---|---|---|
| Stop raid scripts and mass bot joins | A captcha or anti-raid bot | They are a human, not a script |
| Keep out second accounts of banned members | An alt-detection bot | Their account doesn't match an earlier one |
| Let in only your students, staff or employees | An email verification bot | They receive mail at your domain |
| Let in only your Roblox group or token holders | A Roblox or token-gating bot | They own that game account or wallet |

The [comparison of Discord verification bots](../compare.md) lists bots for each job with what they cost. Many servers run two: a captcha bot against raids, and email verification for membership.

Whichever you choose, the setup has the same shape: invite the bot, move its role above the Verified role, tell it which role to give, and post its button in your verification channel.

### Example: email verification with EmailVerify { #email-verification }

If the question is "does this person belong to our school, company or course?", email verification answers it. [EmailVerify](../index.md) sends a 6-digit code to the address a member enters and only accepts addresses at the domains you allow, such as `@youruni.edu` or `@*.edu`.

1. [Add EmailVerify to your server](https://discord.com/api/oauth2/authorize?client_id=895056197789564969&permissions=268553344&scope=bot%20applications.commands).
2. Run `/setup`. It creates the Verified role (and an Unverified role if you want), asks for your allowed email domains, and posts the verification button in the channel you pick.
3. Run `/testmail you@yourdomain.com` to check the code arrives and doesn't land in spam.
4. Optional: `/settings auto-verify enable` prompts every new member to verify the moment they join.

Members then click the button, type their address into a popup, and enter the code from the email. The bot gives them the Verified role, plus any role you mapped to their domain, for example Student or Staff. Each server gets 25 verification emails a month for free. The [quick start](../setup.md) has the details and a 60-second video.

<div class="ev-cta" markdown>
[:fontawesome-brands-discord: Add EmailVerify to your server](https://discord.com/api/oauth2/authorize?client_id=895056197789564969&permissions=268553344&scope=bot%20applications.commands){ .md-button .md-button--primary }
[Quick start guide](../setup.md){ .md-button }
</div>

## Step 7: Test before you announce it { #test }

Join with a second Discord account, or ask a friend, and walk through it as a new member:

- Before verifying, the new account sees only the verification channel (and your rules).
- The verification completes without an error, and the role arrives.
- After verifying, the member channels appear.

If the role doesn't arrive, the bot's role is almost always below the role it's trying to give. With EmailVerify, `/status` names any role it can't assign and any permission it's missing.

---

## Which kind of verification does your server need? { #which }

<ul class="ev-checks">
<li><strong>A public gaming or fan server with raids:</strong> verification level Medium or High, plus a captcha or anti-raid bot.</li>
<li><strong>A university course, society or department server:</strong> email verification against your institution's domain. See <a href="/use-cases/university/">verifying students with their school email</a>.</li>
<li><strong>A company, team or partner server:</strong> email verification against your company domain. See <a href="/use-cases/company/">restricting a server to your company's email domain</a>.</li>
<li><strong>A paid course, event or hackathon:</strong> an allowlist of the exact addresses that registered. See <a href="/use-cases/communities/">courses, events and hackathons</a>.</li>
<li><strong>A small private group of friends:</strong> an invite link that expires, and nothing else.</li>
</ul>

## If you're a member trying to get verified { #members }

If you joined a server and can't see any channels or can't post:

- **Look for a channel called verify, verification, rules or start-here.** It usually has a message with a button. Click it and follow the steps: solve a captcha, accept the rules, or enter the code a bot emails you.
- **If Discord asks you to accept rules**, read and agree to them in the prompt at the bottom of the channel.
- **If you can read but not write**, the server's verification level may need a verified email or phone number on your Discord account, or a few minutes' wait.
- **If a bot emailed you a code that never arrived**, check your spam or junk folder. With EmailVerify, the "Code Sent" message has a **Resend code** button after 60 seconds, and a code stays valid for 15 minutes.

Still stuck? Ask the server's moderators. Only they can see how their verification is set up.

---

## Common questions

??? question "How do I add verification to my Discord server?"
    First set Discord's own verification level and, on a Community server, Rules Screening. Then create a verification channel that everyone can see, hide your other channels from `@everyone`, and give access through a Verified role. A verification bot hands out that role once a member passes its check, for example a captcha or a code sent to their school or work email.

??? question "How do I make a verification channel on Discord?"
    Create a text channel such as `#verify` at the top of your server. Let `@everyone` view it but turn off Send Messages, so it only holds the verification message. Post your bot's verification button there, for EmailVerify with `/setup` or `/button`. Then hide every other channel from `@everyone` and allow it for the Verified role.

??? question "What do Discord's verification levels do?"
    They set what a member's Discord account must meet before it can send messages in your server. Low needs a verified email on the Discord account, Medium needs that account to be older than five minutes, High also needs ten minutes of membership in your server, and Highest needs a verified phone number. They check the Discord account, not who the person is.

??? question "Do I need a bot for Discord verification?"
    Not for basic spam protection. Discord's verification levels and Rules Screening cost nothing and need no bot. You need a bot when you want a check Discord doesn't do, such as a captcha against raid scripts or proof that a member has an email address at your university or company.

??? question "How do I get verified in a Discord server as a member?"
    Look for a channel named verify, verification, rules or start-here and follow the instructions there. Usually you click a button and complete the bot's check, such as a captcha or a code sent to your email address. If you can't see any channel at all, the server may want you to accept its rules first or verify the email or phone number on your Discord account.

---

## Related

- [The best Discord verification bots, compared](../compare.md)
- [Quick start: set up EmailVerify in three minutes](../setup.md)
- [Verify students with their school email](../use-cases/university.md)
- [Restrict a server to your company's email domain](../use-cases/company.md)
- [All EmailVerify commands](../commands.md)

<p class="ev-vs-note">Sources for Discord's own features: Discord's help articles on <a href="https://support.discord.com/hc/en-us/articles/216679607-Verification-Levels">Verification Levels</a> and the <a href="https://support.discord.com/hc/en-us/articles/1500000466882-Rules-Screening-FAQ">Rules Screening FAQ</a>.</p>
