---
title: How to Verify Students on Discord With Their School Email
description: Keep a class, society or university Discord server to students and staff. Verify their school email, from @*.edu to any campus domain, with separate roles.
faq:
  - q: How do I verify students on Discord?
    a: Add an email verification bot such as EmailVerify, allow your school's email domain (for example @students.youruni.edu, or @*.edu for any US college), and hide your channels from everyone without the Verified role. Students click a button, enter their school email and type back the 6-digit code they receive, and the bot gives them the role.
  - q: How do I make sure only students can join my university Discord server?
    a: Add an email verification bot and set the allowed domain to your institution's domain, for example @*.edu or @students.uni-example.de. Members must prove they receive mail at that domain before the bot grants them a role, and you deny channel access to anyone without it.
  - q: Can students and staff get different roles automatically?
    a: Yes. Map each domain to its own role with /domainrole. Someone verifying with @staff.university.edu receives the Staff role while @students.university.edu receives Student, and both also receive any default verified role you configured.
  - q: Does this work for universities outside the United States that do not use .edu?
    a: Yes. Any domain works, including multi-level ones such as @uni-goettingen.de or @student.tudelft.nl, and wildcards let you cover every subdomain of an institution at once.
  - q: Is storing student email addresses in a Discord bot GDPR-compliant?
    a: After verification, EmailVerify's database keeps only a hash of the address (MD5 of the lowercased address). The address itself is kept in plain text only until the code is entered or expires (15 minutes) and in the technical sending log for up to 30 days. A hash can still be matched against an address someone already knows or guesses, such as a student number at your domain. If you set a log channel, each verification is posted there with the address. Members can delete their own record with /data delete-user and admins can wipe an entire server with /data delete-server.
---

# How to verify students on Discord with their school email

A Discord invite link doesn't know who is using it. To keep a class, society or university server to your own students, ask members to verify with their school email before they see anything. If students and staff have different email domains, each group can get its own role and channels.

## Student email verification in five steps { #steps }

1. **[Add EmailVerify](https://discord.com/api/oauth2/authorize?client_id=895056197789564969&permissions=268553344&scope=bot%20applications.commands)** to your server.
2. **Run `/setup`.** Let it create a Verified role, and enter your school's email domain, for example `@students.youruni.edu`, or `@*.edu` to accept any US college address.
3. **Hide your channels from `@everyone`** and open them to the Verified role, so unverified people only see the verification channel. The [verification guide](../guides/discord-verification.md#lock-channels) shows how.
4. **Optional: split students from staff** with `/domainrole add domain:@staff.youruni.edu role:@Staff`.
5. **Run `/testmail` with a school address.** University spam filters are strict, so check the code arrives before you share the invite.

Students then click the button, enter their school email, and type back the 6-digit code from their inbox. Nobody checks student cards by hand. Each server gets 25 verification emails a month for free; the section on [semester spikes](#semester-spikes) covers intake weeks.

<div class="ev-cta" markdown>
[:fontawesome-brands-discord: Add to your server](https://discord.com/api/oauth2/authorize?client_id=895056197789564969&permissions=268553344&scope=bot%20applications.commands){ .md-button .md-button--primary }
[Quick start guide →](../setup.md){ .md-button }
</div>

---

## Who this is for

<ul class="ev-checks">
<li><strong>Course and module servers</strong> — only enrolled students, no lurkers from other cohorts.</li>
<li><strong>Department and faculty servers</strong> — students and staff separated automatically by their address.</li>
<li><strong>Societies, clubs and student unions</strong> — membership limited to the institution.</li>
<li><strong>Applicant and open-day servers</strong> — a fixed allowlist of invited addresses instead of a domain.</li>
<li><strong>Alumni networks</strong> — a CSV of known addresses, since alumni rarely share a live domain.</li>
</ul>

---

## Setting it up for a university

Allowed domains support wildcards, which matters because universities almost never use a single flat domain.

```
/domain add @*.edu
```

Accepts any US university address. For a specific institution, or one outside the `.edu` system:

```
/domain add @uni-goettingen.de
/domain add @*.cam.ac.uk
/domain add @student.tudelft.nl
```

You can add as many as you like — a joint programme across two universities just gets both domains.

### Split students from staff automatically

Most institutions issue students and staff addresses on different subdomains. Map each one to its own role and the sorting happens by itself:

```
/domainrole add domain:@students.university.edu role:@Student
/domainrole add domain:@staff.university.edu    role:@Faculty
/domainrole add domain:@alumni.university.edu   role:@Alumni
```

Members receive the domain-specific role **plus** whatever default role you set in `/setup` (or with `/role add`). No manual role handing-out, and no admin having to judge whether a screenshot of a student card is real.

### Make verification mandatory

```
/settings auto-unverified enable
/settings auto-verify enable
```

The first gives every new arrival an "Unverified" role — deny that role access to your channels and unverified members simply can't read anything. The second prompts them to verify the moment they join, rather than hoping they find the button.

---

## Semester spikes

Verification traffic at a university is not spread evenly across the year. It's near zero for months and then several hundred people arrive in the first fortnight of term.

The free tier covers 25 verification emails per server per month, which is enough for a small society year-round but not for an intake week. Two ways to handle the spike:

- **[Credit packs](../premium.md)** — one-time purchase, no expiry date, roll over month to month for as long as we run the bot. A 500-pack bought before September can cover a whole intake and still have credits left in the spring.
- **[Standard subscription](../premium.md)** — unlimited sends, sensible if you run several large servers or verify continuously.

You'll get warnings at 80% and 95% of the free quota with a run-out forecast, so the cap never arrives as a surprise mid-intake.

---

## Deliverability at universities

This deserves its own warning: **university mail filters are the most aggressive you'll encounter.** A verification code from an unfamiliar sender is exactly the shape of thing they quarantine.

Always run `/testmail` against an address at your own institution before you announce the server:

```
/testmail your.name@university.edu
```

If it lands in junk, paid plans route mail through Zoho ZeptoMail — EU-hosted and transactional-only, so no marketing senders share its IP reputation. That difference is usually what gets codes into university inboxes reliably.

If your IT department will do it, asking them to allowlist the sending domain is the most robust fix of all.

---

## Data protection

Student email addresses are personal data, and a Discord bot holding a plaintext list of them is a genuine liability for whoever set it up.

<ul class="ev-checks">
<li><strong>After verification, only a hash is kept.</strong> The address itself stays in the technical sending log for up to 30 days. A hash can still be matched against an address someone already knows or guesses, such as a student number at your domain. With a log channel set, each verification is posted there with the address, so keep that channel to admins.</li>
<li><strong>Members can erase themselves</strong> with <code>/data delete-user</code>, which also removes their verified status.</li>
<li><strong>Admins can wipe the server's whole record</strong> with <code>/data delete-server</code>.</li>
<li><strong>Mail for paying servers stays in the EU</strong> (Zoho ZeptoMail, EU data residency).</li>
<li><strong>The source is auditable</strong> — AGPL-3.0, so your IT department can read exactly what it does, or host it themselves.</li>
</ul>

Full details in the [privacy policy](../legal/datenschutz.md).

!!! info "If your institution needs a formal agreement"
    Departments procuring a tool officially usually need a data processing agreement rather than a click-through. Self-hosting sidesteps the question entirely — the [Docker image](https://github.com/lkaesberg/EmailVerify#-self-hosting) is public and no data ever leaves your infrastructure. For anything else, ask in the [support server](https://discord.com/invite/fEBSHUQXu2).

---

## Isn't this what Discord Student Hubs do? { #student-hubs }

Not quite. A **Discord Student Hub** verifies a student's school email to let them into Discord's hub for their school, where they find classmates and student-run servers. It doesn't decide who gets into *your* server or which channels they see there: Discord says servers listed in a hub may include non-students. Hubs also exist only for schools Discord has opened one for.

Use a hub to be found by students; use email verification in your own server to keep it to them. More detail in the [comparison with Student Hubs and Guild.xyz](../compare.md#discord-student-hubs).

---

## What this does and doesn't prove

Worth being precise about, because it changes how you should use it.

**It proves** the person controls a mailbox at your institution's domain, right now.

**It does not prove** they are currently enrolled. Most universities let graduates keep their address indefinitely, so a `@*.edu` gate will let alumni through. If current enrolment is what you actually need, use a CSV allowlist of this year's registered students instead of a domain rule — see [courses and events](communities.md) for how that works.

---

## Related

- [Quick start guide](../setup.md) — three steps, with a 60-second video
- [How to set up verification on Discord](../guides/discord-verification.md) — channels, roles and Discord's own settings
- [The best Discord verification bots, compared](../compare.md)
- [Companies and teams](company.md) — the same thing for a corporate domain
- [Courses, events and hackathons](communities.md) — fixed allowlists instead of domains

<div class="ev-cta" markdown>
[:fontawesome-brands-discord: Add EmailVerify to your server](https://discord.com/api/oauth2/authorize?client_id=895056197789564969&permissions=268553344&scope=bot%20applications.commands){ .md-button .md-button--primary }
[See pricing](../premium.md){ .md-button }
</div>
