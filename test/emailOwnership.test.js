// SPDX-License-Identifier: AGPL-3.0-or-later
require('./helpers/env')
const { test, before, after } = require('node:test')
const assert = require('node:assert/strict')

const database = require('../src/database/Database')
const EmailUser = require('../src/database/EmailUser')
const { takeEmailOwnership } = require('../src/utils/resolveVerificationRoles')

const GUILD = 'g1'
const user = (email, userID, guildID = GUILD) => new EmailUser(email, userID, guildID, 'role', 0)
const holders = (email, guildID = GUILD) => database.getEmailHolderIds(email, guildID)
const taken = (previousHolderIds = []) => ({ owned: true, blocked: false, previousHolderIds })

before(async () => {
    assert.equal(await database.migrated, true)
})
after(() => new Promise((resolve) => database.db.close(() => resolve())))

test('replace: the new holder takes the address and reports whom it replaced', async () => {
    assert.deepEqual(await takeEmailOwnership(user('seq', 'P')), taken())
    assert.deepEqual(await takeEmailOwnership(user('seq', 'Q')), taken(['P']))
    // Re-verifying with one's own address displaces nobody.
    assert.deepEqual(await takeEmailOwnership(user('seq', 'Q'), 'replace'), taken())
    assert.deepEqual(await holders('seq'), ['Q'])
})

test('replace: every holder left from allow mode is displaced, also by one of them', async () => {
    for (const id of ['A', 'B', 'C']) await takeEmailOwnership(user('shared', id), 'allow')
    // A verified first, so its row is the oldest: verifying again must still make it the newest.
    const result = await takeEmailOwnership(user('shared', 'A'), 'replace')
    assert.equal(result.owned, true)
    assert.deepEqual(result.previousHolderIds.sort(), ['B', 'C'])
    assert.deepEqual(await holders('shared'), ['A'])
})

test('replace: concurrent verifications of one address leave one holder, who displaced the other', async () => {
    for (let i = 0; i < 20; i++) {
        const email = `concurrent-${i}`
        const [p, q] = await Promise.all([takeEmailOwnership(user(email, 'P')), takeEmailOwnership(user(email, 'Q'))])
        assert.ok(p.owned && q.owned)
        const left = await holders(email)
        assert.equal(left.length, 1, `iteration ${i}`)
        const winner = left[0] === 'P' ? p : q
        const loser = left[0] === 'P' ? q : p
        assert.deepEqual(winner.previousHolderIds, [left[0] === 'P' ? 'Q' : 'P'], `iteration ${i}`)
        assert.deepEqual(loser.previousHolderIds, [], `iteration ${i}`)
    }
})

test('block: an address another member holds is refused and nothing is written', async () => {
    assert.deepEqual(await takeEmailOwnership(user('once', 'P'), 'block'), taken())
    assert.deepEqual(await takeEmailOwnership(user('once', 'Q'), 'block'), { owned: false, blocked: true, previousHolderIds: [] })
    assert.deepEqual(await holders('once'), ['P'])
    // The holder can verify again, and the same address is free in another server.
    assert.deepEqual(await takeEmailOwnership(user('once', 'P'), 'block'), taken())
    assert.deepEqual(await takeEmailOwnership(user('once', 'Q', 'g2'), 'block'), taken())
    assert.deepEqual(await holders('once'), ['P'])
})

test('block: members who shared an address before the switch can still re-verify', async () => {
    for (const id of ['A', 'B']) await takeEmailOwnership(user('legacy', id), 'allow')
    assert.deepEqual(await takeEmailOwnership(user('legacy', 'B'), 'block'), taken())
    assert.equal((await takeEmailOwnership(user('legacy', 'C'), 'block')).blocked, true)
    assert.deepEqual(await holders('legacy'), ['A', 'B'])
})

test('block: of two members claiming a free address at once, exactly one gets it', async () => {
    for (let i = 0; i < 20; i++) {
        const email = `block-race-${i}`
        const results = await Promise.all([takeEmailOwnership(user(email, 'P'), 'block'), takeEmailOwnership(user(email, 'Q'), 'block')])
        assert.equal(results.filter(r => r.owned).length, 1, `iteration ${i}`)
        assert.equal(results.filter(r => r.blocked).length, 1, `iteration ${i}`)
        assert.equal((await holders(email)).length, 1, `iteration ${i}`)
    }
})

test('allow: every member keeps the address and nobody is displaced', async () => {
    assert.deepEqual(await takeEmailOwnership(user('open', 'P'), 'allow'), taken())
    assert.deepEqual(await takeEmailOwnership(user('open', 'Q'), 'allow'), taken())
    assert.deepEqual(await takeEmailOwnership(user('open', 'P'), 'allow'), taken())
    assert.deepEqual(await holders('open'), ['P', 'Q'])
    assert.equal(await database.userHasEmailInGuild('P', GUILD), true)
})

test('a DB error writes nothing and is reported as not owned', async () => {
    const realRun = database.db.run
    database.db.run = function (sql, params, callback) { callback.call({ changes: 0 }, new Error('boom')) }
    try {
        for (const mode of ['replace', 'block', 'allow']) {
            assert.deepEqual(await takeEmailOwnership(user('err', 'P'), mode), { owned: false, blocked: false, previousHolderIds: [] })
        }
    } finally {
        database.db.run = realRun
    }
    assert.deepEqual(await holders('err'), [])
})

test('replace: if the older holders cannot be removed, the new row is taken back', async () => {
    await takeEmailOwnership(user('half', 'P'))
    const realAll = database.db.all
    database.db.all = function (sql, params, callback) {
        if (/^\s*DELETE/.test(sql)) return callback(new Error('boom'))
        return realAll.apply(this, arguments)
    }
    try {
        assert.equal((await takeEmailOwnership(user('half', 'Q'))).owned, false)
    } finally {
        database.db.all = realAll
    }
    assert.deepEqual(await holders('half'), ['P'])
})

test('the duplicate mode is saved with the server settings and defaults to replace', async () => {
    const read = () => new Promise((resolve) => database.getServerSettings('settings-guild', resolve))
    const fresh = await read()
    assert.equal(fresh.duplicateMode, 'replace')
    fresh.duplicateMode = 'block'
    await database.updateServerSettings('settings-guild', fresh)
    const saved = await read()
    assert.equal(saved.duplicateMode, 'block')
    saved.duplicateMode = 'nonsense'
    await database.updateServerSettings('settings-guild', saved)
    assert.equal((await read()).duplicateMode, 'replace')
})
