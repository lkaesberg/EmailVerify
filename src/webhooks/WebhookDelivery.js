// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2021-2026 Lars Benedikt Kaesberg
//
// This file is part of EmailVerify, a Discord email verification bot.
// EmailVerify is free software: you can redistribute it and/or modify it under
// the terms of the GNU Affero General Public License as published by the Free
// Software Foundation, either version 3 of the License, or (at your option) any
// later version. See the LICENSE file for details.

// Sending one signed webhook request to a URL a server admin chose.
//
// The URL is admin input and the request leaves from our server, so it must never
// reach anything on our own network (SSRF). The address check runs inside the
// socket's DNS lookup, on the very addresses the connection then uses: checking the
// name once and connecting later would let a hostname that re-resolves to 127.0.0.1
// between the two (DNS rebinding) slip through.

const crypto = require('crypto')
const dns = require('dns')
const http = require('http')
const https = require('https')
const net = require('net')

const MAX_URL_LENGTH = 2048
const REQUEST_TIMEOUT_MS = 5000
const USER_AGENT = 'EmailVerify-Webhooks/1.0 (+https://getemailverified.com/webhooks/)'
const SECRET_PREFIX = 'whsec_'

// Addresses a webhook may never connect to: this host, private networks, link-local
// (cloud metadata lives at 169.254.169.254), carrier-grade NAT, documentation and
// benchmark ranges, multicast and reserved space. IPv6 translation prefixes (NAT64,
// 6to4) are blocked whole, because they can carry any IPv4 address inside them.
const blocked = new net.BlockList()
for (const [address, prefix] of [
    ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8],
    ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24],
    ['192.88.99.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['198.51.100.0', 24],
    ['203.0.113.0', 24], ['224.0.0.0', 4], ['240.0.0.0', 4]
]) blocked.addSubnet(address, prefix, 'ipv4')
for (const [address, prefix] of [
    ['::', 128], ['::1', 128], ['64:ff9b::', 96], ['64:ff9b:1::', 48], ['100::', 64],
    ['2001::', 32], ['2001:db8::', 32], ['2002::', 16], ['fc00::', 7], ['fe80::', 10],
    ['fec0::', 10], ['ff00::', 8]
]) blocked.addSubnet(address, prefix, 'ipv6')

/** Whether a webhook may connect to this IP address. */
function isPublicAddress(address) {
    if (net.isIPv4(address)) return !blocked.check(address, 'ipv4')
    if (net.isIPv6(address)) {
        // ::ffff:a.b.c.d (and its hex form) is IPv4 underneath: judge the IPv4 address.
        const mapped = /^::ffff:(?:0:)?(\d+\.\d+\.\d+\.\d+)$/i.exec(address)
        if (mapped) return isPublicAddress(mapped[1])
        const hexMapped = /^::ffff:(?:0:)?([0-9a-f]{1,4}):([0-9a-f]{1,4})$/i.exec(address)
        if (hexMapped) {
            const hi = parseInt(hexMapped[1], 16)
            const lo = parseInt(hexMapped[2], 16)
            return isPublicAddress(`${hi >> 8}.${hi & 255}.${lo >> 8}.${lo & 255}`)
        }
        return !blocked.check(address, 'ipv6')
    }
    return false
}

/**
 * Check a URL an admin typed. Returns { ok: true, url } with the normalised URL, or
 * { ok: false, reason } with reason one of: 'invalid', 'too_long', 'not_https',
 * 'credentials', 'discord_webhook', 'private_address'.
 *
 * Only the URL itself is judged here; where its hostname points is checked when a
 * request is made (see guardedLookup).
 */
function validateWebhookUrl(raw, { allowLocalEndpoints = false } = {}) {
    const text = typeof raw === 'string' ? raw.trim() : ''
    if (!text) return { ok: false, reason: 'invalid' }
    if (text.length > MAX_URL_LENGTH) return { ok: false, reason: 'too_long' }
    let url
    try {
        url = new URL(text)
    } catch {
        return { ok: false, reason: 'invalid' }
    }
    if (url.protocol !== 'https:' && !(allowLocalEndpoints && url.protocol === 'http:')) {
        return { ok: false, reason: 'not_https' }
    }
    if (!url.hostname) return { ok: false, reason: 'invalid' }
    // A password in the URL would be shown back in /webhook status and kept in our
    // database in a form people don't expect to be a secret.
    if (url.username || url.password) return { ok: false, reason: 'credentials' }
    // A Discord channel webhook would answer every event with 400: the payload is not
    // a Discord message. The log channel is the way to see verifications in Discord.
    const host = url.hostname.toLowerCase().replace(/\.$/, '')
    if (/(^|\.)(discord|discordapp)\.com$/.test(host) && /^\/api\/(v\d+\/)?webhooks\//.test(url.pathname)) {
        return { ok: false, reason: 'discord_webhook' }
    }
    // An address typed in directly can be judged now rather than at the first event.
    const literal = host.replace(/^\[|\]$/g, '')
    if (!allowLocalEndpoints && net.isIP(literal) && !isPublicAddress(literal)) {
        return { ok: false, reason: 'private_address' }
    }
    if (!allowLocalEndpoints && (host === 'localhost' || host.endsWith('.localhost'))) {
        return { ok: false, reason: 'private_address' }
    }
    url.hash = ''
    return { ok: true, url: url.toString() }
}

/**
 * Look the URL's host up now, so /webhook set can say "no such host" or "private
 * address" straight away instead of at the first verification. Requests check again
 * on every connection (guardedLookup); this is only for early feedback.
 *
 * @returns {Promise<{ ok: boolean, reason?: 'not_found'|'private_address' }>}
 */
function checkHost(rawUrl, { allowLocalEndpoints = false } = {}) {
    if (allowLocalEndpoints) return Promise.resolve({ ok: true })
    const hostname = new URL(rawUrl).hostname.replace(/^\[|\]$/g, '')
    return new Promise((resolve) => {
        guardedLookup(hostname, { all: true }, (err) => {
            if (!err) return resolve({ ok: true })
            resolve({ ok: false, reason: err.code === 'EBLOCKEDADDRESS' ? 'private_address' : 'not_found' })
        })
    })
}

/** The host to show admins: enough to recognise the endpoint, without the secret path. */
function displayHost(rawUrl) {
    try {
        return new URL(rawUrl).host
    } catch {
        return '?'
    }
}

/** A new signing secret, shown to the admin once when the webhook is set. */
function generateSecret() {
    return SECRET_PREFIX + crypto.randomBytes(32).toString('base64url')
}

/**
 * The signature header value for a request: HMAC-SHA256 over "<timestamp>.<body>",
 * hex. Receivers recompute it with their copy of the secret; the timestamp inside
 * the signed text lets them refuse old requests replayed later.
 */
function sign(secret, timestamp, body) {
    return 'sha256=' + crypto.createHmac('sha256', secret).update(`${timestamp}.${body}`, 'utf8').digest('hex')
}

class BlockedAddressError extends Error {
    constructor(hostname) {
        super(`${hostname} resolves to an address webhooks may not reach`)
        this.code = 'EBLOCKEDADDRESS'
    }
}

/**
 * A dns.lookup replacement for the request's socket: resolves the name, refuses the
 * connection if any address it returns is not public, and otherwise hands those same
 * addresses to the socket. Refusing on any bad address (not just the first) keeps a
 * name with one public and one private record from being raced into the private one.
 */
function guardedLookup(hostname, options, callback) {
    if (typeof options === 'function') {
        callback = options
        options = {}
    }
    dns.lookup(hostname, { ...options, all: true }, (err, addresses) => {
        if (err) return callback(err)
        if (!addresses.length || addresses.some(a => !isPublicAddress(a.address))) {
            return callback(new BlockedAddressError(hostname))
        }
        if (options.all) return callback(null, addresses)
        callback(null, addresses[0].address, addresses[0].family)
    })
}

/**
 * POST one JSON event. Never throws. Redirects are not followed: a 3xx counts as a
 * failure, so a public URL cannot bounce the request onto an internal one.
 *
 * @param {object} opts
 * @param {string} opts.url
 * @param {string} opts.secret
 * @param {string} opts.body          the JSON text, sent and signed byte for byte
 * @param {string} opts.eventType     e.g. 'member.verified'
 * @param {string} opts.eventId       stable across retries, for receivers to de-duplicate
 * @param {boolean} [opts.allowLocalEndpoints]  self-hosting only: allow http and private addresses
 * @returns {Promise<{ ok: boolean, status: number|null, error: string|null, ms: number }>}
 */
function deliver({ url, secret, body, eventType, eventId, allowLocalEndpoints = false, timeoutMs = REQUEST_TIMEOUT_MS }) {
    const started = Date.now()
    const done = (status, error) => ({ ok: status !== null && status >= 200 && status < 300, status, error, ms: Date.now() - started })

    const checked = validateWebhookUrl(url, { allowLocalEndpoints })
    if (!checked.ok) return Promise.resolve(done(null, checked.reason))
    const target = new URL(checked.url)
    const timestamp = Math.floor(Date.now() / 1000)

    return new Promise((resolve) => {
        let settled = false
        const finish = (status, error) => {
            if (settled) return
            settled = true
            clearTimeout(timer)
            resolve(done(status, error))
        }
        const transport = target.protocol === 'http:' ? http : https
        const req = transport.request(target, {
            method: 'POST',
            lookup: allowLocalEndpoints ? undefined : guardedLookup,
            // A fresh connection per request: a pooled socket would skip the lookup.
            agent: false,
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(body),
                'User-Agent': USER_AGENT,
                'X-EmailVerify-Event': eventType,
                'X-EmailVerify-Delivery': eventId,
                'X-EmailVerify-Timestamp': String(timestamp),
                'X-EmailVerify-Signature': sign(secret, timestamp, body)
            }
        }, (res) => {
            // The receiver's answer is not used; drain it so the socket closes.
            res.resume()
            finish(res.statusCode, res.statusCode >= 200 && res.statusCode < 300 ? null : `http_${res.statusCode}`)
        })
        // One deadline for the whole exchange (connect, TLS, response headers).
        const timer = setTimeout(() => {
            finish(null, 'timeout')
            req.destroy()
        }, timeoutMs)
        req.on('error', (err) => {
            finish(null, err.code === 'EBLOCKEDADDRESS' ? 'private_address' : (err.code || 'network_error'))
        })
        req.end(body)
    })
}

module.exports = {
    validateWebhookUrl,
    checkHost,
    isPublicAddress,
    displayHost,
    generateSecret,
    sign,
    deliver,
    guardedLookup,
    SECRET_PREFIX,
    REQUEST_TIMEOUT_MS
}
