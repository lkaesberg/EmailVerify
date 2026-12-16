// SPDX-License-Identifier: AGPL-3.0-or-later
// Preloaded into a child process running src/EmailBot.js (after env.js): replaces
// Client#login so the bot never connects, then verifies members through the real
// code-entry handler on servers with a webhook pointing at a local receiver. What the
// receiver got and what the queue held is printed as JSON.

const path = require('path')
const http = require('http')
const { Client, Collection } = require('discord.js')
const { repoRoot, testConfig } = require('./env')

// Before the bot loads: local endpoints (the receiver is on 127.0.0.1) and a Pro SKU.
testConfig.webhooks = { allowLocalEndpoints: true }
testConfig.monetization.skus.subscriptionTier2 = 'sku-tier2'

const CODE = '123456'
const SECRET = 'whsec_probe'
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function makeGuild(id) {
    const roles = new Collection([
        ['role-verified', { id: 'role-verified', name: 'Verified' }],
        ['role-unverified', { id: 'role-unverified', name: 'Unverified' }]
    ])
    const members = new Map()
    const member = (userId) => {
        if (!members.has(userId)) {
            const held = new Set(['role-unverified'])
            members.set(userId, {
                id: userId, held,
                roles: { add: async (role) => { held.add(role.id) }, remove: async (role) => { held.delete(role.id) } },
                send: async () => {}
            })
        }
        return members.get(userId)
    }
    return {
        id, name: `Guild ${id}`, member,
        iconURL: () => null,
        roles: { cache: roles, fetch: async () => roles },
        members: { fetch: async (userId) => member(userId) },
        channels: { cache: new Collection(), fetch: async () => null }
    }
}

function startReceiver() {
    const requests = []
    let status = 204
    const server = http.createServer((req, res) => {
        let body = ''
        req.on('data', (chunk) => { body += chunk })
        req.on('end', () => {
            requests.push({ path: req.url, headers: req.headers, body })
            res.writeHead(req.url.startsWith('/fail') ? 500 : status)
            res.end()
        })
    })
    return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve({
        requests, base: `http://127.0.0.1:${server.address().port}`, close: () => server.close()
    })))
}

Client.prototype.login = function () {
    const client = this
    const database = require(path.join(repoRoot, 'src/database/Database'))
    const md5hash = require(path.join(repoRoot, 'src/crypto/Crypto'))
    const webhooks = require(path.join(repoRoot, 'src/webhooks/VerificationWebhooks'))
    const dbRun = (sql, params = []) => new Promise((resolve, reject) => database.db.run(sql, params, (e) => e ? reject(e) : resolve()))
    const dbGet = (sql, params = []) => new Promise((resolve, reject) => database.db.get(sql, params, (e, row) => e ? reject(e) : resolve(row)))

    const guilds = {}
    const notices = []
    webhooks.configure({
        resolveGuild: async (id) => guilds[id] || null,
        notifyAdmins: async ({ errorTitle, errorMessage }) => { notices.push({ errorTitle, errorMessage }); return true }
    })

    async function setUpGuild(id, url) {
        const guild = makeGuild(id)
        guilds[id] = guild
        client.guilds.cache.set(guild.id, guild)
        const settings = await new Promise((resolve) => database.getServerSettings(guild.id, resolve))
        Object.assign(settings, { defaultRoles: ['role-verified'], unverifiedRoleName: 'role-unverified' })
        await database.updateServerSettings(guild.id, settings)
        await database.setGuildWebhook(guild.id, url, SECRET, 'admin')
        return guild
    }

    async function verify(guild, userId, email, entitlements) {
        await database.setPendingVerification(userId, guild.id, { code: CODE, emailHash: md5hash(email), logEmail: email, expiresAt: Date.now() + 600000 })
        let reply
        const replied = new Promise((resolve) => { reply = resolve })
        client.emit('interactionCreate', {
            isRoleSelectMenu: () => false, isChannelSelectMenu: () => false, isButton: () => false,
            isModalSubmit: () => true, isAutocomplete: () => false, isCommand: () => false,
            customId: `codeModal:${guild.id}`,
            user: { id: userId, username: `user_${userId}`, globalName: `User ${userId}` },
            guildId: guild.id, guild, client,
            entitlements,
            fields: { getTextInputValue: () => CODE },
            deferReply: async () => {}, deleteReply: async () => {}, followUp: async () => {},
            editReply: async (payload) => { reply(payload.embeds[0].data.title) },
            webhook: { deleteMessage: async () => {} }
        })
        return Promise.race([replied, wait(10000).then(() => 'NO REPLY')])
    }

    async function until(check, ms = 3000) {
        const end = Date.now() + ms
        while (Date.now() < end) {
            if (await check()) return true
            await wait(25)
        }
        return false
    }

    const pro = () => new Collection([['ent-1', { skuId: 'sku-tier2' }]])
    const queued = async (guildId) => (await dbGet('SELECT COUNT(*) AS n FROM webhook_deliveries WHERE guildID = ?', [guildId])).n

    ;(async () => {
        const receiver = await startReceiver()
        const result = {}

        // A Pro server: the event arrives once, signed, and leaves the queue.
        const proGuild = await setUpGuild('guild-pro', `${receiver.base}/pro`)
        const proReply = await verify(proGuild, 'A', 'ada@cs.uni.example', pro())
        await until(() => receiver.requests.some(r => r.path === '/pro'))
        await until(async () => (await queued(proGuild.id)) === 0)
        const hook = await database.getGuildWebhook(proGuild.id)
        result.pro = {
            reply: proReply,
            requests: receiver.requests.filter(r => r.path === '/pro'),
            queued: await queued(proGuild.id),
            lastSuccess: !!hook.lastSuccessAt,
            lastStatus: hook.lastStatus
        }

        // Without Pro: verified as usual, nothing sent, nothing queued.
        const freeGuild = await setUpGuild('guild-free', `${receiver.base}/free`)
        const freeReply = await verify(freeGuild, 'B', 'bob@uni.example', new Collection())
        await wait(300)
        result.free = {
            reply: freeReply,
            requests: receiver.requests.filter(r => r.path === '/free').length,
            queued: await queued(freeGuild.id)
        }

        // A failing endpoint: the event waits for a retry; once out of retries it is
        // dropped and counted, and enough of those switch the webhook off.
        const failGuild = await setUpGuild('guild-fail', `${receiver.base}/fail`)
        await verify(failGuild, 'C', 'cy@uni.example', pro())
        await until(() => receiver.requests.some(r => r.path === '/fail'))
        await until(async () => (await dbGet('SELECT attempts FROM webhook_deliveries WHERE guildID = ?', [failGuild.id]))?.attempts === 1)
        const pending = await dbGet('SELECT id, attempts, nextAttemptAt, lockedUntil FROM webhook_deliveries WHERE guildID = ?', [failGuild.id])
        result.retry = { attempts: pending.attempts, waits: pending.nextAttemptAt > Date.now() + 30000, unlocked: pending.lockedUntil === 0 }

        await dbRun('UPDATE webhook_deliveries SET attempts = 4, nextAttemptAt = 0 WHERE id = ?', [pending.id])
        await webhooks.attemptDelivery(pending.id)
        const afterFirst = await database.getGuildWebhook(failGuild.id)
        result.exhausted = { queued: await queued(failGuild.id), failedEvents: afterFirst.failedEvents, disabled: !!afterFirst.disabledAt, notices: notices.map(n => n.errorTitle) }

        await dbRun('UPDATE guild_webhooks SET failedEvents = 9 WHERE guildID = ?', [failGuild.id])
        const id = await database.enqueueWebhookDelivery({ guildID: failGuild.id, userID: 'C', eventId: 'evt_last', eventType: 'member.verified', payload: '{}', maxQueued: 500 })
        await dbRun('UPDATE webhook_deliveries SET attempts = 4 WHERE id = ?', [id])
        await webhooks.attemptDelivery(id)
        const afterTenth = await database.getGuildWebhook(failGuild.id)
        result.disabled = { disabled: !!afterTenth.disabledAt, failedEvents: afterTenth.failedEvents, notices: notices.map(n => n.errorTitle), message: notices.at(-1)?.errorMessage }
        // Switched off: the next verification queues nothing.
        await verify(failGuild, 'D', 'dee@uni.example', pro())
        await wait(300)
        result.disabled.queuedAfter = await queued(failGuild.id)

        // Deleting a member's data drops their undelivered events.
        await database.enqueueWebhookDelivery({ guildID: proGuild.id, userID: 'Z', eventId: 'evt_z', eventType: 'member.verified', payload: '{}', maxQueued: 500 })
        database.deleteUserData('Z')
        await wait(100)
        result.deleteUser = { queued: (await dbGet("SELECT COUNT(*) AS n FROM webhook_deliveries WHERE userID = 'Z'")).n }

        // Removing the server's data removes the webhook.
        database.deleteServerData(proGuild.id)
        await wait(100)
        result.deleteServer = { hook: await database.getGuildWebhook(proGuild.id) }

        receiver.close()
        process.stdout.write(JSON.stringify({ webhookFlow: result }) + '\n')
        process.exit(0)
    })().catch((e) => {
        process.stdout.write(JSON.stringify({ webhookFlow: null, error: e.stack }) + '\n')
        process.exit(1)
    })
    return new Promise(() => {})
}
