---
title: How to Set Up Email Verification on a Discord Server
description: Set up EmailVerify in about three minutes. Choose a Discord role and approved domains, then test delivery with /testmail.
video_file: assets/setup-video.mp4
video_thumb: assets/video-thumb.jpg
video_duration: PT1M46S
video_title: "Discord Verification Bot Setup in 60 Seconds: Email Verification with EmailVerify"
# Full ISO 8601 date-time with offset — Search Console flags a bare date as
# "missing timezone". Quoted so PyYAML does not turn it into a datetime object,
# which would render with a space instead of the "T".
video_date: "2026-08-27T12:00:00+02:00"
faq:
  - q: How long does it take to set up email verification on Discord?
    a: About three minutes. Invite the bot, then run the /setup wizard; it asks for a role and the allowed email domains and posts the verification button for you. Finish with /testmail to check the email arrives.
  - q: Why do members get "Can't find roles. Please contact the admin!"?
    a: The EmailVerify role sits below the verified role in your server's role list, so Discord will not let it assign that role. Drag the EmailVerify role above every role it needs to grant, in Server Settings then Roles.
  - q: Verification emails are going to spam. What can I do?
    a: Run /testmail with your own address to see where it lands. Free-tier mail goes through the operator's own mail server; Standard and Pro subscriptions send through Zoho ZeptoMail, a paid email delivery service that lands in the inbox more often, which resolves most filtering problems at universities.
---

# Quick start

Have your allowed email domains handy. Setup takes about three minutes, including a test email to check delivery.

<div class="ev-video">
  <img src="/assets/video-thumb.jpg" alt="Video: setting up EmailVerify in a Discord server" width="1280" height="720" loading="lazy">
  <button class="ev-video-btn" type="button" data-ev-video="/assets/setup-video.mp4" data-ev-captions="/assets/setup-video.en.vtt" data-ev-title="Discord Verification Bot Setup in 60 Seconds: Email Verification with EmailVerify">
    <span class="ev-video-play" aria-hidden="true"></span>
    <span class="ev-video-text">
      <span class="ev-video-caption">Watch the setup walkthrough</span>
      <span class="ev-video-note">Click to play · 1:46</span>
    </span>
  </button>
</div>

---

## Before you start

You need **Administrator** permission on the Discord server. You don't need a role yet: `/setup` can create a **Verified** role for you, and an optional **Unverified** role for new members.

!!! warning "Using roles you already have? Put the bot's role above them"
    Discord refuses to let a bot assign a role that sits above its own. Open **Server Settings → Roles** and drag **EmailVerify** above your verified and unverified roles. Skipping this is the single most common cause of the `Can't find roles. Please contact the admin!` error. Roles that `/setup` creates are placed below the bot's role automatically, so they never have this problem.

---

## The three steps

<div class="ev-steps" markdown>

<div class="ev-step" markdown>
**Invite the bot.**
Use the [invite link](https://discord.com/api/oauth2/authorize?client_id=895056197789564969&permissions=268553344&scope=bot%20applications.commands) and pick your server. The bot posts a short welcome message with a link back to this guide.
</div>

<div class="ev-step" markdown>
**Run `/setup`.**
A short wizard: let it create the role verified members get (or pick your own), optionally create an Unverified role for new members, add the email domains you accept, and pick the channel the verification button goes in. It writes the configuration and posts the button for you.
</div>

<div class="ev-step" markdown>
**Run `/testmail your@address.com`.**
Sends a real verification mail so you can see whether it lands in the inbox or in spam — *before* you announce the server to anyone. Worth doing every time.
</div>

</div>

That's the whole setup. Members now click the button, enter their address, receive a 6-digit code, type it back, and get the role.

---

## Prefer to configure it manually?

Start with `/setup` unless you have a reason not to. It is a shortcut for these commands, which you can also run one by one instead:

| Step | Command | Notes |
|---|---|---|
| Default role | `/role add @Verified` | Given to everyone who verifies, whatever their domain. |
| Allowed domains | `/domain add @university.edu` | Use `@*.edu` for every `.edu` address. Omit entirely to accept any valid email. |
| Verification button | `/button "Click to verify"` | Run it in your verification channel to post the message with the button members click there, or pass `channel:` to post somewhere else. |
| Test delivery | `/testmail you@example.com` | Confirms the email is sent and shows whether it lands in spam. |
| Check config | `/status` | Lists your settings and flags problems it can detect. |

[Full command reference →](commands.md){ .md-button }

---

## Common refinements

### Different roles for different domains

Map a domain to its own role and members receive it in addition to your default role:

```
/domainrole add domain:@staff.company.com role:@Staff
/domainrole add domain:@*.edu role:@Student
```

### Lock the server down until someone verifies

A role on its own doesn't hide anything. Verification only keeps people out once your channels are visible to verified members and hidden from everyone else. The bot can't change channel permissions for you, so do this once, per category:

1. Right-click a members-only **category** (or channel) → **Edit Category** → **Permissions**.
2. On **`@everyone`**, turn **View Channel** off (✕).
3. Add your verified role (for example **Verified**) and turn **View Channel** on (✓).
4. Keep the channel with the verification button visible to `@everyone`, or nobody can start verifying.

Channels inside a category follow it unless they have their own overrides, so a handful of categories usually covers the whole server. This works for members who joined before you set it up, too.

The [guide to setting up verification on Discord](guides/discord-verification.md) adds Discord's own verification levels, Rules Screening and a checklist for testing.

Two options make it stricter, and they combine:

- **An Unverified role** — `/setup` can create one and give it to every new member (or use `/role unverified` with `/settings auto-unverified enable`). Deny that role **View Channel** where you want it kept out. It only reaches members who join after you turn it on.
- **`/settings auto-verify enable`** — new members are prompted to verify the moment they join, instead of having to find the button themselves.

### Block throwaway addresses

```
/blacklist add *@tempmail.*
/blacklist add *@mailinator.com
```

Wildcards work on both sides of the `@`, so `*spam*` blocks any address containing "spam".

### Keep a record of who verified

`/settings log-channel #verification-log` posts every successful verification to a channel. On Pro, `/export logs` writes the whole history to CSV.

---

## Troubleshooting

??? question "`Can't find roles. Please contact the admin!` / roles aren't being assigned"
    The EmailVerify role is below the role it's trying to assign. Open **Server Settings → Roles** and drag **EmailVerify** *above* every role it hands out. Discord enforces this and no permission setting overrides it.

    You don't have to guess: run **`/status`**, which checks live whether the bot holds the permissions it needs and whether each configured role is actually assignable, and names the ones that aren't. The bot also warns you the moment you set an unassignable role with `/role`, `/domainrole` or `/setup`, and messages your admins when a real verification fails because of it.

    A role that belongs to another bot, an integration, or Nitro boosting can **never** be assigned, by any bot, at any position — pick a different role for those.

??? question "The bot is missing permissions"
    Run **`/status`** — the **Bot Permissions & Role Order** section lists exactly what's missing and why each one is needed.

    The quickest fix is to [re-invite the bot](https://discord.com/api/oauth2/authorize?client_id=895056197789564969&permissions=268553344&scope=bot%20applications.commands). Re-inviting a bot that's already in the server doesn't remove it or reset anything — Discord just updates its permissions — so nothing is lost. Alternatively, enable the permissions by hand in **Server Settings → Roles → EmailVerify**.

    | Permission | Needed for |
    |---|---|
    | Manage Roles | Assigning and removing the verified / unverified roles |
    | View Channels | Seeing the channel with the verification button |
    | Send Messages | Posting the verification button and log lines |
    | Embed Links | Posting the verification button message, admin alerts and the welcome post. Slash-command replies and DMs work without it, so members can still verify — but `/button` and `/setup` can't post the button they click |
    | Read Message History | Reading the log channel for `/export` |
    | Attach Files | Attaching the CSV produced by `/export` |
    | View Audit Log | DMing whoever added the bot with the setup guide |

    The last three are optional: without them the bot still verifies members, but those specific features degrade.

??? question "Nobody is receiving the verification emails"
    Run `/testmail` with an address you control. If that arrives but members' don't, the recipients' mail provider is filtering — universities in particular run aggressive filters. Paid plans send through Zoho ZeptoMail (a paid email delivery service in the EU), which lands in the inbox more often than a shared mail server.

??? question "The member says the code doesn't work"
    Codes are valid for 15 minutes and allow 5 attempts. The "Code Sent" message carries a **Resend code** button with a 60-second cooldown. After 5 failed attempts they need a fresh code.

??? question "I hit the monthly limit"
    The free tier is 25 verification emails per server per month, resetting on the 1st. You'll have been warned at 80% and 95%. [Credit packs or a subscription](premium.md) lift the cap; credits have no expiry date and stay valid for as long as we run the bot.

??? question "I want to run it on my own infrastructure"
    It's AGPL-3.0 with a published Docker image. Point it at your own mail server (SMTP) and the monthly limit doesn't apply to you at all. See the [self-hosting section of the README](https://github.com/lkaesberg/EmailVerify#-self-hosting).

---

<div class="ev-cta" markdown>
[:fontawesome-brands-discord: Add EmailVerify to your server](https://discord.com/api/oauth2/authorize?client_id=895056197789564969&permissions=268553344&scope=bot%20applications.commands){ .md-button .md-button--primary }
[Support server](https://discord.com/invite/fEBSHUQXu2){ .md-button }
</div>
