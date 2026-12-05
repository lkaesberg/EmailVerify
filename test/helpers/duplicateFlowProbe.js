// SPDX-License-Identifier: AGPL-3.0-or-later
// Preloaded into a child process running src/EmailBot.js (after env.js): replaces
// Client#login so the bot never connects, then drives the real code-entry handler with
// fake guilds and interactions. In each duplicate mode, members A and B verify with the
// same address one after the other; what each mode left behind is printed as JSON.

const path = require('path')
const { Client, Collection } = require('discord.js')
const { repoRoot } = require('./env')

const EMAIL = 'shared@uni.example'
const CODE = '123456'
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function makeGuild(id) {
    const roles = new Collection([
        ['role-verified', { id: 'role-verified', name: 'Verified' }],
        ['role-unverified', { id: 'role-unverified', name: 'Unverified' }]
    ])
    const members = new Map()
    const logs = []
    const member = (userId) => {
        if (!members.has(userId)) {
            const held = new Set(['role-unverified'])
            const dms = []
            members.set(userId, {
                id: userId, held, dms,
                roles: { add: async (role) => { held.add(role.id) }, remove: async (role) => { held.delete(role.id) } },
                send: async (message) => { dms.push(message) }
            })
        }
        return members.get(userId)
    }
    return {
        id, name: `Guild ${id}`, logs, member,
        iconURL: () => null,
        roles: { cache: roles, fetch: async () => roles },
        members: { fetch: async (userId) => member(userId) },
        channels: { cache: new Collection([['log', { send: async (message) => { logs.push(message.content) } }]]), fetch: async () => null }
    }
}

Client.prototype.login = function () {
    const client = this
    const database = require(path.join(repoRoot, 'src/database/Database'))
    const md5hash = require(path.join(repoRoot, 'src/crypto/Crypto'))

    async function submitCode(guild, userId) {
        await database.setPendingVerification(userId, guild.id, { code: CODE, emailHash: md5hash(EMAIL), logEmail: EMAIL, expiresAt: Date.now() + 600000 })
        let reply
        const replied = new Promise((resolve) => { reply = resolve })
        client.emit('interactionCreate', {
            isRoleSelectMenu: () => false, isChannelSelectMenu: () => false, isButton: () => false,
            isModalSubmit: () => true, isAutocomplete: () => false, isCommand: () => false,
            customId: `codeModal:${guild.id}`,
            user: { id: userId }, guildId: guild.id, guild, client,
            entitlements: new Collection(),
            fields: { getTextInputValue: () => CODE },
            deferReply: async () => {}, deleteReply: async () => {}, followUp: async () => {},
            editReply: async (payload) => { reply(payload.embeds[0].data.title) },
            webhook: { deleteMessage: async () => {} }
        })
        const title = await Promise.race([replied, wait(10000).then(() => 'NO REPLY')])
        await wait(150) // the previous holder is displaced after the reply
        return title
    }

    async function scenario(mode) {
        const guild = makeGuild(`guild-${mode}`)
        client.guilds.cache.set(guild.id, guild)
        const settings = await new Promise((resolve) => database.getServerSettings(guild.id, resolve))
        Object.assign(settings, { defaultRoles: ['role-verified'], unverifiedRoleName: 'role-unverified', logChannel: 'log', duplicateMode: mode })
        await database.updateServerSettings(guild.id, settings)

        const replies = [await submitCode(guild, 'A'), await submitCode(guild, 'B')]
        return {
            replies,
            holders: await database.getEmailHolderIds(md5hash(EMAIL), guild.id),
            rolesA: [...guild.member('A').held].sort(),
            rolesB: [...guild.member('B').held].sort(),
            dmsToA: guild.member('A').dms.length,
            logs: guild.logs,
            pendingB: await database.getPendingVerification('B', guild.id)
        }
    }

    (async () => {
        const result = {}
        for (const mode of ['replace', 'block', 'allow']) result[mode] = await scenario(mode)
        process.stdout.write(JSON.stringify({ duplicateFlow: result }) + '\n')
        process.exit(0)
    })().catch((e) => {
        process.stdout.write(JSON.stringify({ duplicateFlow: null, error: e.stack }) + '\n')
        process.exit(1)
    })
    return new Promise(() => {})
}
