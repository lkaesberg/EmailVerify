---
title: Verification Webhooks — Send Every Verification to Zapier, Make or Your Systems
description: With EmailVerify Pro, every member who verifies on your Discord server is sent to a URL you choose, signed, as it happens. Set-up for Zapier, Make and n8n, the event format, signature checks and retries.
---

# Verification webhooks

Every time a member verifies on your server, EmailVerify sends the details to a URL
you choose, within seconds. Point it at **Zapier**, **Make**, **n8n** or your own
endpoint to add the member to a spreadsheet, a CRM or a welcome-email tool, or to
mark them as verified in your own systems, without writing any glue code.

!!! info "Included with the Pro subscription"
    Webhooks are part of the **Pro** subscription, like the
    [allowed-email API](api.md). They stop sending when the subscription ends.
    `/webhook remove` works on every plan.

---

## 1. Set it up

In your Discord server, run:

```
/webhook set url:https://your-endpoint.example/emailverify
```

The reply is ephemeral (only you see it) and contains a **signing secret**, shown
once. Your endpoint can use it to check that a request really comes from EmailVerify
(see [Check the signature](#3-check-the-signature)). Running `/webhook set` again,
even with the same URL, issues a new secret and switches a webhook that was turned
off back on.

Then send a sample event:

```
/webhook test
```

The reply says whether your endpoint accepted it. Zapier and Make need this sample to
learn which fields an event has.

| Command | What it does |
| --- | --- |
| `/webhook set url:<url>` | Send verifications to this URL; issues a new signing secret |
| `/webhook test` | Send a `webhook.test` event now and show the result |
| `/webhook status` | Show the endpoint's host, whether it is on, the last attempt and success, and how many events are waiting |
| `/webhook remove` | Stop sending and drop any events still waiting |

The URL must start with `https://`. URLs that point to a private or local network
are refused, and so are Discord channel webhooks: they can't read these events. To
see verifications inside Discord, use `/settings log-channel` instead.

### Zapier

1. Create a Zap. As the trigger, choose **Webhooks by Zapier**, then **Catch Hook**.
2. Copy the webhook URL Zapier shows and run `/webhook set url:<that URL>`.
3. Run `/webhook test`, then click **Test trigger** in Zapier. The sample event
   appears with all its fields.
4. Add your action, for example **Google Sheets → Create Spreadsheet Row**, and map
   `email`, `member username`, `domain` and so on to your columns.

### Make

1. Create a scenario and add the **Webhooks → Custom webhook** module.
2. Click **Add**, name the webhook, and copy the address Make shows.
3. Run `/webhook set url:<that address>`, then `/webhook test`. Make reads the
   data structure from the sample.
4. Add the modules that should run for each verification.

### n8n

Add a **Webhook** node with the HTTP method **POST**, copy its **Production URL**
into `/webhook set`, and activate the workflow. The event's fields are in the node's
`body`.

---

## 2. The event

Each verification is one `POST` with a JSON body:

```json
{
  "id": "evt_5f0c1d2e3a4b5c6d7e8f9a0b",
  "type": "member.verified",
  "createdAt": "2026-12-16T14:03:21.482Z",
  "server": { "id": "123456789012345678", "name": "CHS Student Council" },
  "member": { "id": "234567890123456789", "username": "ada_l", "globalName": "Ada" },
  "email": "ada@students.example.edu",
  "domain": "students.example.edu",
  "roles": [
    { "id": "345678901234567890", "name": "Verified" },
    { "id": "456789012345678901", "name": "Student" }
  ],
  "method": "email_code"
}
```

| Field | Meaning |
| --- | --- |
| `id` | Unique per event, and the same on every retry of it. Use it to ignore duplicates. |
| `type` | `member.verified`, or `webhook.test` for the sample from `/webhook test` |
| `createdAt` | When the member verified (UTC, ISO 8601) |
| `server` | The Discord server's ID and name |
| `member` | The member's Discord ID, username and display name (`globalName` can be `null`) |
| `email` | The address the member proved they own, in lowercase |
| `domain` | The part after the `@` |
| `roles` | The roles EmailVerify gave the member |
| `method` | How the address was proven. Today always `email_code` |

The test event has the same shape with `"type": "webhook.test"`, a sample address
and a sample role.

Every request also carries these headers:

| Header | Value |
| --- | --- |
| `Content-Type` | `application/json` |
| `User-Agent` | `EmailVerify-Webhooks/1.0 (+https://getemailverified.com/webhooks/)` |
| `X-EmailVerify-Event` | The event type, e.g. `member.verified` |
| `X-EmailVerify-Delivery` | The event's `id` |
| `X-EmailVerify-Timestamp` | When this request was sent, in Unix seconds |
| `X-EmailVerify-Signature` | `sha256=` and the HMAC-SHA256 of `<timestamp>.<body>`, in hex |

---

## 3. Check the signature

Anyone who learns your endpoint's URL could send it fake events. The signature
proves a request came from EmailVerify and wasn't changed: recompute it with your
signing secret over the **raw** request body (before any JSON parsing), compare in
constant time, and refuse requests whose timestamp is more than five minutes off.

=== "Node.js"

    ```js
    const crypto = require('crypto')

    // rawBody: the request body exactly as received (a string or Buffer)
    function isFromEmailVerify(headers, rawBody, secret) {
        const timestamp = headers['x-emailverify-timestamp'] || ''
        const signature = headers['x-emailverify-signature'] || ''
        const expected = 'sha256=' + crypto
            .createHmac('sha256', secret)
            .update(`${timestamp}.${rawBody}`)
            .digest('hex')
        const fresh = Math.abs(Date.now() / 1000 - Number(timestamp)) < 300
        return fresh
            && signature.length === expected.length
            && crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))
    }
    ```

=== "Python"

    ```python
    import hashlib
    import hmac
    import time

    # raw_body: the request body exactly as received (bytes)
    def is_from_emailverify(headers, raw_body: bytes, secret: str) -> bool:
        timestamp = headers.get("X-EmailVerify-Timestamp", "")
        signature = headers.get("X-EmailVerify-Signature", "")
        expected = "sha256=" + hmac.new(
            secret.encode(), timestamp.encode() + b"." + raw_body, hashlib.sha256
        ).hexdigest()
        fresh = timestamp.isdigit() and abs(time.time() - int(timestamp)) < 300
        return fresh and hmac.compare_digest(signature, expected)
    ```

Zapier and Make don't check signatures for you. If the URL is only known to you,
that is usually fine; if it may leak, add a filter step that compares a field you
trust, or forward to your own endpoint that checks the signature.

---

## 4. Delivery and retries

- Your endpoint has **5 seconds** to answer with any `2xx` status. Anything else
  (another status, a redirect, a timeout, no connection) counts as a failure.
  Redirects are not followed.
- A failed event is retried after 1 minute, 5 minutes, 30 minutes and 2 hours:
  five attempts over about two and a half hours. After that it is dropped and the
  server's admins get one message (at most one a day) through the bot's error
  notifications.
- When **10 events in a row** are dropped, the webhook is switched off and the
  admins are told. Fix the endpoint and run `/webhook set` again to switch it on.
- Up to 500 events per server wait for delivery; more than that are not queued.
- Delivery is **at least once**: after a network hiccup the same event can arrive
  twice. Use `id` to ignore repeats. Events can also arrive out of order.

---

## Privacy

An event contains the member's email address, Discord ID and username. Sending
them to your endpoint is your server's decision, the same as showing them in your
log channel: you are responsible for where they go and for telling your members.

On our side, an event is kept only until it is delivered or dropped, at most about
two and a half hours. `/data delete-user` also removes a member's events that are
still waiting, and removing the bot from a server deletes its webhook. See the
[privacy policy](legal/datenschutz.md).

## Self-hosting

On your own instance the same rules apply. To let webhooks reach `http://` URLs and
addresses on your own network (an n8n next to the bot, say), set this in
`config/config.json`:

```json
"webhooks": { "allowLocalEndpoints": true }
```

Leave it off on any instance other people's servers use.
