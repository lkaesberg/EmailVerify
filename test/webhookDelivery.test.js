// SPDX-License-Identifier: AGPL-3.0-or-later
// The pieces of a webhook request that must never go wrong: which URLs are refused,
// which addresses may be reached, how requests are signed, and what a request carries.
const { test } = require('node:test')
const assert = require('node:assert/strict')
const crypto = require('crypto')
const http = require('http')
const {
    validateWebhookUrl, isPublicAddress, sign, deliver, guardedLookup, checkHost, displayHost, generateSecret
} = require('../src/webhooks/WebhookDelivery')

test('URLs: https only, no credentials, no Discord webhooks, no private literals', () => {
    assert.deepEqual(validateWebhookUrl('https://hooks.zapier.com/hooks/catch/1/abc/'), { ok: true, url: 'https://hooks.zapier.com/hooks/catch/1/abc/' })
    assert.equal(validateWebhookUrl('  https://hook.eu1.make.com/xyz#frag ').url, 'https://hook.eu1.make.com/xyz')
    assert.equal(validateWebhookUrl('http://example.com/hook').reason, 'not_https')
    assert.equal(validateWebhookUrl('ftp://example.com').reason, 'not_https')
    assert.equal(validateWebhookUrl('not a url').reason, 'invalid')
    assert.equal(validateWebhookUrl('').reason, 'invalid')
    assert.equal(validateWebhookUrl('https://' + 'a'.repeat(2050) + '.com').reason, 'too_long')
    assert.equal(validateWebhookUrl('https://user:pw@example.com/').reason, 'credentials')
    assert.equal(validateWebhookUrl('https://discord.com/api/webhooks/1/abc').reason, 'discord_webhook')
    assert.equal(validateWebhookUrl('https://canary.discord.com/api/v10/webhooks/1/abc').reason, 'discord_webhook')
    assert.equal(validateWebhookUrl('https://discord.com/developers').ok, true)
    assert.equal(validateWebhookUrl('https://127.0.0.1/hook').reason, 'private_address')
    assert.equal(validateWebhookUrl('https://[::1]/hook').reason, 'private_address')
    assert.equal(validateWebhookUrl('https://169.254.169.254/latest/meta-data').reason, 'private_address')
    assert.equal(validateWebhookUrl('https://localhost/hook').reason, 'private_address')
    // Self-hosters may point at their own network.
    assert.equal(validateWebhookUrl('http://127.0.0.1:5678/hook', { allowLocalEndpoints: true }).ok, true)
})

test('addresses: private, local and translated ranges are refused', () => {
    for (const address of [
        '127.0.0.1', '10.1.2.3', '172.16.0.1', '172.31.255.255', '192.168.1.1', '169.254.169.254',
        '100.64.0.1', '0.0.0.0', '224.0.0.1', '255.255.255.255',
        '::', '::1', 'fe80::1', 'fd00::1', '::ffff:127.0.0.1', '::ffff:7f00:1', '::ffff:10.0.0.1',
        '64:ff9b::a00:1', '2002:7f00:1::', 'not-an-ip'
    ]) assert.equal(isPublicAddress(address), false, address)
    for (const address of ['8.8.8.8', '172.32.0.1', '1.1.1.1', '2606:4700:4700::1111', '::ffff:8.8.8.8']) {
        assert.equal(isPublicAddress(address), true, address)
    }
})

test('lookups that land on a private address are refused', async () => {
    const lookup = (host) => new Promise((resolve) => guardedLookup(host, {}, (err, address) => resolve(err ? err.code : address)))
    assert.equal(await lookup('localhost'), 'EBLOCKEDADDRESS')
    assert.equal(await lookup('127.0.0.1'), 'EBLOCKEDADDRESS')
    assert.deepEqual(await checkHost('https://localhost/hook'), { ok: false, reason: 'private_address' })
})

test('signature is HMAC-SHA256 over "<timestamp>.<body>"', () => {
    const expected = crypto.createHmac('sha256', 'whsec_test').update('1700000000.{"a":1}').digest('hex')
    assert.equal(sign('whsec_test', 1700000000, '{"a":1}'), `sha256=${expected}`)
    assert.match(generateSecret(), /^whsec_[A-Za-z0-9_-]{43}$/)
    assert.equal(displayHost('https://hooks.zapier.com/hooks/catch/1/secret-path/'), 'hooks.zapier.com')
})

function receiver(handler) {
    const requests = []
    const server = http.createServer((req, res) => {
        let body = ''
        req.on('data', (chunk) => { body += chunk })
        req.on('end', () => {
            requests.push({ method: req.method, headers: req.headers, body })
            handler(req, res)
        })
    })
    return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve({
        server, requests, url: `http://127.0.0.1:${server.address().port}/hook`
    })))
}

test('a delivery posts the body with event headers and a signature the receiver can check', async () => {
    const { server, requests, url } = await receiver((req, res) => { res.writeHead(204); res.end() })
    try {
        const body = JSON.stringify({ id: 'evt_1', type: 'member.verified' })
        const result = await deliver({ url, secret: 'whsec_s', body, eventType: 'member.verified', eventId: 'evt_1', allowLocalEndpoints: true })
        assert.equal(result.ok, true)
        assert.equal(result.status, 204)
        assert.equal(requests.length, 1)
        const [req] = requests
        assert.equal(req.method, 'POST')
        assert.equal(req.body, body)
        assert.equal(req.headers['content-type'], 'application/json')
        assert.equal(req.headers['x-emailverify-event'], 'member.verified')
        assert.equal(req.headers['x-emailverify-delivery'], 'evt_1')
        assert.equal(req.headers['x-emailverify-signature'], sign('whsec_s', req.headers['x-emailverify-timestamp'], body))
        assert.ok(Math.abs(Number(req.headers['x-emailverify-timestamp']) - Date.now() / 1000) < 5)
    } finally {
        server.close()
    }
})

test('non-2xx answers, redirects and timeouts count as failures', async () => {
    let status = 500
    const { server, url } = await receiver((req, res) => {
        if (status === 0) return // never answer
        res.writeHead(status, status === 302 ? { Location: 'http://127.0.0.1/' } : {})
        res.end()
    })
    try {
        const send = (opts = {}) => deliver({ url, secret: 's', body: '{}', eventType: 't', eventId: 'e', allowLocalEndpoints: true, ...opts })
        assert.deepEqual((({ ok, status, error }) => ({ ok, status, error }))(await send()), { ok: false, status: 500, error: 'http_500' })
        status = 302
        assert.equal((await send()).ok, false)
        status = 0
        const timedOut = await send({ timeoutMs: 200 })
        assert.deepEqual([timedOut.ok, timedOut.error], [false, 'timeout'])
    } finally {
        server.closeAllConnections?.()
        server.close()
    }
})

test('without the self-hosting switch, local endpoints are never contacted', async () => {
    const { server, requests, url } = await receiver((req, res) => { res.writeHead(200); res.end() })
    try {
        const plain = await deliver({ url, secret: 's', body: '{}', eventType: 't', eventId: 'e' })
        assert.deepEqual([plain.ok, plain.error], [false, 'not_https'])
        const tls = await deliver({ url: url.replace('http:', 'https:'), secret: 's', body: '{}', eventType: 't', eventId: 'e' })
        assert.deepEqual([tls.ok, tls.error], [false, 'private_address'])
        assert.equal(requests.length, 0)
    } finally {
        server.close()
    }
})
