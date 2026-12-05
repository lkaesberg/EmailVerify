// SPDX-License-Identifier: AGPL-3.0-or-later
// /settings duplicate-emails, end to end through the real code-entry handler: two
// members verify with the same address in a server of each mode.
const { test, before } = require('node:test')
const assert = require('node:assert/strict')
const path = require('path')
const { spawnSync } = require('child_process')

const helpers = path.join(__dirname, 'helpers')
const repoRoot = path.resolve(__dirname, '..')
const english = require('../language/english.json')

const VERIFIED = ['role-verified']
const UNVERIFIED = ['role-unverified']
const SUCCESS_LOG = (id) => `✅ <@${id}> → \`shared@uni.example\` [Verified]`

let flow

before(() => {
    const child = spawnSync(process.execPath, [
        '-r', path.join(helpers, 'env.js'),
        '-r', path.join(helpers, 'duplicateFlowProbe.js'),
        path.join(repoRoot, 'src/EmailBot.js')
    ], { encoding: 'utf8', timeout: 60000, env: { ...process.env, DB_ENCRYPTION_KEY: '' } })
    const line = child.stdout.split('\n').find((l) => l.startsWith('{"duplicateFlow"'))
    assert.ok(line, `no probe output\nstdout:\n${child.stdout}\nstderr:\n${child.stderr}`)
    const parsed = JSON.parse(line)
    assert.ok(parsed.duplicateFlow, parsed.error)
    flow = parsed.duplicateFlow
})

test('replace: the second member takes the address, the first is unverified and told', () => {
    const { replies, holders, rolesA, rolesB, dmsToA, logs } = flow.replace
    assert.deepEqual(replies, [english.verificationSuccessTitle, english.verificationSuccessTitle])
    assert.deepEqual(holders, ['B'])
    assert.deepEqual(rolesA, UNVERIFIED)
    assert.deepEqual(rolesB, VERIFIED)
    assert.equal(dmsToA, 1)
    assert.deepEqual(logs, [SUCCESS_LOG('A'), SUCCESS_LOG('B')])
})

test('block: the second member is refused, gets no role, and the attempt is logged', () => {
    const { replies, holders, rolesA, rolesB, dmsToA, logs, pendingB } = flow.block
    assert.deepEqual(replies, [english.verificationSuccessTitle, english.emailInUseTitle])
    assert.deepEqual(holders, ['A'])
    assert.deepEqual(rolesA, VERIFIED)
    assert.deepEqual(rolesB, UNVERIFIED)
    assert.equal(dmsToA, 0)
    assert.deepEqual(logs, [SUCCESS_LOG('A'), '🚫 <@B> → `shared@uni.example` (already used by <@A>)'])
    // The code is spent: entering it again cannot verify.
    assert.equal(pendingB, null)
})

test('allow: both members stay verified with the same address', () => {
    const { replies, holders, rolesA, rolesB, dmsToA, logs } = flow.allow
    assert.deepEqual(replies, [english.verificationSuccessTitle, english.verificationSuccessTitle])
    assert.deepEqual(holders, ['A', 'B'])
    assert.deepEqual(rolesA, VERIFIED)
    assert.deepEqual(rolesB, VERIFIED)
    assert.equal(dmsToA, 0)
    assert.deepEqual(logs, [SUCCESS_LOG('A'), SUCCESS_LOG('B')])
})
