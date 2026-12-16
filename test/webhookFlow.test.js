// SPDX-License-Identifier: AGPL-3.0-or-later
// /webhook end to end through the real code-entry handler: members verify on servers
// whose webhook points at a local receiver.
const { test, before } = require('node:test')
const assert = require('node:assert/strict')
const path = require('path')
const { spawnSync } = require('child_process')

const helpers = path.join(__dirname, 'helpers')
const repoRoot = path.resolve(__dirname, '..')
const english = require('../language/english.json')
const { sign } = require('../src/webhooks/WebhookDelivery')

let flow

before(() => {
    const child = spawnSync(process.execPath, [
        '-r', path.join(helpers, 'env.js'),
        '-r', path.join(helpers, 'webhookFlowProbe.js'),
        path.join(repoRoot, 'src/EmailBot.js')
    ], { encoding: 'utf8', timeout: 60000, env: { ...process.env, DB_ENCRYPTION_KEY: '' } })
    const line = child.stdout.split('\n').find((l) => l.startsWith('{"webhookFlow"'))
    assert.ok(line, `no probe output\nstdout:\n${child.stdout}\nstderr:\n${child.stderr}`)
    const parsed = JSON.parse(line)
    assert.ok(parsed.webhookFlow, parsed.error)
    flow = parsed.webhookFlow
})

test('Pro server: one signed member.verified event, then the queue is empty', () => {
    const { reply, requests, queued, lastSuccess, lastStatus } = flow.pro
    assert.equal(reply, english.verificationSuccessTitle)
    assert.equal(requests.length, 1)
    const [req] = requests
    assert.equal(req.headers['x-emailverify-event'], 'member.verified')
    assert.equal(req.headers['x-emailverify-signature'], sign('whsec_probe', req.headers['x-emailverify-timestamp'], req.body))
    const event = JSON.parse(req.body)
    assert.match(event.id, /^evt_[0-9a-f]{24}$/)
    assert.equal(req.headers['x-emailverify-delivery'], event.id)
    assert.equal(event.type, 'member.verified')
    assert.ok(!Number.isNaN(Date.parse(event.createdAt)))
    assert.deepEqual(event.server, { id: 'guild-pro', name: 'Guild guild-pro' })
    assert.deepEqual(event.member, { id: 'A', username: 'user_A', globalName: 'User A' })
    assert.equal(event.email, 'ada@cs.uni.example')
    assert.equal(event.domain, 'cs.uni.example')
    assert.deepEqual(event.roles, [{ id: 'role-verified', name: 'Verified' }])
    assert.equal(event.method, 'email_code')
    assert.equal(queued, 0)
    assert.equal(lastSuccess, true)
    assert.equal(lastStatus, 204)
})

test('without Pro the member still verifies, and nothing is sent or queued', () => {
    assert.deepEqual(flow.free, { reply: english.verificationSuccessTitle, requests: 0, queued: 0 })
})

test('a failed delivery waits for a retry instead of being dropped', () => {
    assert.deepEqual(flow.retry, { attempts: 1, waits: true, unlocked: true })
})

test('an event out of retries is dropped, counted, and the admins are told once', () => {
    assert.deepEqual(flow.exhausted, { queued: 0, failedEvents: 1, disabled: false, notices: [english.webhookFailedTitle] })
})

test('ten failed events in a row switch the webhook off and say so', () => {
    const { disabled, failedEvents, notices, message, queuedAfter } = flow.disabled
    assert.equal(disabled, true)
    assert.equal(failedEvents, 10)
    assert.deepEqual(notices, [english.webhookFailedTitle, english.webhookDisabledTitle])
    assert.match(message, /\*\*127\.0\.0\.1:\d+\*\* \(HTTP 500\)/)
    assert.equal(queuedAfter, 0)
})

test("deleting a member's or a server's data removes their webhook data", () => {
    assert.equal(flow.deleteUser.queued, 0)
    assert.equal(flow.deleteServer.hook, null)
})
