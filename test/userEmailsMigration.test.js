// SPDX-License-Identifier: AGPL-3.0-or-later
// Migration 31 rebuilds userEmails so several members can hold one address. Start from
// a database as migration 30 left the two tables it touches and check nothing is lost.
const { workDir } = require('./helpers/env')
const { test, before, after } = require('node:test')
const assert = require('node:assert/strict')
const path = require('path')
const sqlite3 = require('sqlite3')

let database

before(async () => {
    const old = new sqlite3.Database(path.join(workDir, 'config', 'bot.db'))
    const exec = (sql) => new Promise((resolve, reject) => old.exec(sql, (e) => e ? reject(e) : resolve()))
    await exec(`
        CREATE TABLE guilds(guildid INT PRIMARY KEY, domains TEXT, verifiedrole TEXT, unverifiedrole TEXT, channelid TEXT, messageid TEXT, language TEXT);
        CREATE TABLE userEmails(email TEXT, userID TEXT, guildID TEXT, groupID TEXT, isPublic INTEGER, PRIMARY KEY (email, guildID));
        CREATE INDEX idx_userEmails_user_guild ON userEmails(userID, guildID);
        INSERT INTO guilds (guildid, language) VALUES (1, 'german');
        INSERT INTO userEmails VALUES ('hash-a', 'U1', 'G1', 'role', 0);
        INSERT INTO userEmails VALUES ('hash-a', 'U2', 'G2', 'role', 0);
        INSERT INTO userEmails VALUES ('hash-b', 'U1', 'G2', 'role', 1);
        INSERT INTO userEmails VALUES ('hash-nobody', NULL, 'G1', 'role', 0);
        PRAGMA user_version = 30;
    `)
    await new Promise((resolve) => old.close(() => resolve()))
    database = require('../src/database/Database')
    assert.equal(await database.migrated, true)
})
after(() => new Promise((resolve) => database.db.close(() => resolve())))

const all = (sql, params = []) => new Promise((resolve, reject) => database.db.all(sql, params, (e, r) => e ? reject(e) : resolve(r)))

test('existing verifications survive the rebuild, in order, and ownerless rows are dropped', async () => {
    const rows = await all('SELECT email, userID, guildID, groupID, isPublic FROM userEmails ORDER BY id')
    assert.deepEqual(rows, [
        { email: 'hash-a', userID: 'U1', guildID: 'G1', groupID: 'role', isPublic: 0 },
        { email: 'hash-a', userID: 'U2', guildID: 'G2', groupID: 'role', isPublic: 0 },
        { email: 'hash-b', userID: 'U1', guildID: 'G2', groupID: 'role', isPublic: 1 }
    ])
    assert.deepEqual((await database.getUserGuildIDs('U1')).sort(), ['G1', 'G2'])
    const indexes = (await all("SELECT name FROM sqlite_master WHERE type = 'index' AND tbl_name = 'userEmails'")).map(r => r.name)
    assert.ok(indexes.includes('idx_userEmails_user_guild'))
    assert.deepEqual(await all("SELECT name FROM sqlite_master WHERE name = 'userEmails_v2'"), [])
})

test('existing servers keep replacing duplicates until they choose otherwise', async () => {
    const settings = await new Promise((resolve) => database.getServerSettings(1, resolve))
    assert.equal(settings.language, 'german')
    assert.equal(settings.duplicateMode, 'replace')
})

test('a migrated address can be shared, blocked and taken over', async () => {
    const EmailUser = require('../src/database/EmailUser')
    const claim = (userID, mode) => database.claimEmail(new EmailUser('hash-a', userID, 'G1', 'role', 0), mode)
    assert.deepEqual(await claim('U9', 'block'), { status: 'blocked', displaced: [] })
    assert.deepEqual(await claim('U9', 'allow'), { status: 'ok', displaced: [] })
    assert.deepEqual(await database.getEmailHolderIds('hash-a', 'G1'), ['U1', 'U9'])
    assert.deepEqual(await claim('U7', 'replace'), { status: 'ok', displaced: ['U1', 'U9'] })
    assert.deepEqual(await database.getEmailHolderIds('hash-a', 'G1'), ['U7'])
    assert.deepEqual(await database.getEmailHolderIds('hash-a', 'G2'), ['U2'])
})
