// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2021-2026 Lars Benedikt Kaesberg
//
// This file is part of EmailVerify, a Discord email verification bot.
// EmailVerify is free software: you can redistribute it and/or modify it under
// the terms of the GNU Affero General Public License as published by the Free
// Software Foundation, either version 3 of the License, or (at your option) any
// later version. See the LICENSE file for details.

// Verification webhooks (Pro): when a member verifies, POST the event to the URL the
// server's admins set with /webhook set, for Zapier, Make, n8n or their own systems.
//
// Every event goes through the webhook_deliveries table. The shard that verified the
// member tries it straight away; if that fails, the primary shard's sweeper retries it
// on a backoff (RETRY_DELAYS_MS) and gives up after the last retry. A short claim on
// the row keeps two shards from sending it twice. Rows are deleted once delivered or
// given up on, so a member's address is kept here for a few hours at most.
//
// An endpoint that keeps failing is switched off after DISABLE_AFTER_FAILED_EVENTS
// events in a row, and the server's admins are told through ErrorNotifier.

const crypto = require('crypto')
const database = require('../database/Database')
const premiumManager = require('../premium/PremiumManager')
const analytics = require('../utils/Analytics')
const { throttledNotify } = require('../utils/notifyThrottle')
const { getLocale } = require('../Language')
const { deliver, displayHost } = require('./WebhookDelivery')
const config = require('../../config/config.json')

// Waits before the 2nd, 3rd, 4th and 5th attempt: five attempts over about 2.5 hours.
const RETRY_DELAYS_MS = [60 * 1000, 5 * 60 * 1000, 30 * 60 * 1000, 2 * 60 * 60 * 1000]
const DISABLE_AFTER_FAILED_EVENTS = 10
const MAX_QUEUED_PER_GUILD = 500
const CLAIM_MS = 60 * 1000
const SWEEP_INTERVAL_MS = 15 * 1000
const SWEEP_BATCH = 50
const FAILURE_NOTICE_INTERVAL_MS = 24 * 60 * 60 * 1000

// Self-hosting only: lets a webhook reach http:// and private addresses (an n8n on
// the same network). Never set on the hosted bot.
const allowLocalEndpoints = config.webhooks?.allowLocalEndpoints === true

let resolveGuild = null
let notifyAdmins = null
let sweepTimer = null
let sweeping = false

/**
 * Give the module what it needs from the bot. Called on every shard.
 *
 * @param {object} deps
 * @param {(guildId: string) => Promise<object|null>} deps.resolveGuild
 * @param {(opts: { guild: object, errorTitle: string, errorMessage: string, language: string }) => Promise<boolean>} deps.notifyAdmins
 */
function configure(deps) {
    resolveGuild = deps.resolveGuild
    notifyAdmins = deps.notifyAdmins
}

function newEventId() {
    return 'evt_' + crypto.randomBytes(12).toString('hex')
}

/** The body of a member.verified event. See docs/webhooks.md for the documented shape. */
function buildVerifiedEvent({ guild, user, email, roles, method, eventId = newEventId(), now = new Date() }) {
    const at = email.lastIndexOf('@')
    return {
        id: eventId,
        type: 'member.verified',
        createdAt: now.toISOString(),
        server: { id: guild.id, name: guild.name },
        member: { id: user.id, username: user.username ?? null, globalName: user.globalName ?? null },
        email,
        domain: at === -1 ? null : email.slice(at + 1),
        roles: roles.map(role => ({ id: role.id, name: role.name })),
        method
    }
}

/** The body of the event /webhook test sends: the same shape, marked as a test. */
function buildTestEvent({ guild, user, now = new Date() }) {
    return {
        ...buildVerifiedEvent({
            guild,
            user,
            email: 'test.member@example.com',
            roles: [{ id: '0', name: 'Verified' }],
            method: 'email_code',
            now
        }),
        type: 'webhook.test'
    }
}

/**
 * Queue a member.verified event, if the server has a webhook and Pro, and try to send
 * it at once. Never throws and never delays the member: the caller does not await the
 * delivery itself.
 */
async function onVerified({ guild, user, email, roles, method, getEntitlements }) {
    try {
        const hook = await database.getGuildWebhook(guild.id)
        if (!hook || hook.disabledAt) return
        // A webhook set while on Pro stops when the subscription does, like the API.
        const access = await premiumManager.canUseApiFeature(guild.id, await getEntitlements())
        if (!access.allowed) {
            analytics.capture({ event: 'webhook_skipped', guild, properties: { reason: 'tier2_required' } })
            return
        }
        const event = buildVerifiedEvent({ guild, user, email, roles, method })
        const id = await database.enqueueWebhookDelivery({
            guildID: guild.id,
            userID: user.id,
            eventId: event.id,
            eventType: event.type,
            payload: JSON.stringify(event),
            maxQueued: MAX_QUEUED_PER_GUILD
        })
        if (id === null) {
            analytics.capture({ event: 'webhook_skipped', guild, properties: { reason: 'queue_full' } })
            return
        }
        attemptDelivery(id).catch(e => console.error('[webhooks] delivery failed:', e))
    } catch (e) {
        console.error('[webhooks] Could not queue a verification event:', e)
    }
}

/**
 * Try one queued delivery, if it is due and nobody else holds it. On failure it is
 * rescheduled, or dropped after the last retry.
 */
async function attemptDelivery(id) {
    const row = await database.claimWebhookDelivery(id, CLAIM_MS)
    if (!row) return
    const hook = await database.getGuildWebhook(row.guildID)
    if (!hook || hook.disabledAt) {
        await database.deleteWebhookDelivery(id)
        return
    }

    const result = await deliver({
        url: hook.url,
        secret: hook.secret,
        body: row.payload,
        eventType: row.eventType,
        eventId: row.eventId,
        allowLocalEndpoints
    })
    const attempts = row.attempts + 1

    if (result.ok) {
        await database.deleteWebhookDelivery(id)
        await database.recordWebhookAttempt(row.guildID, { ok: true, status: result.status })
        analytics.capture({ event: 'webhook_delivered', guildId: row.guildID, properties: { attempts, status: result.status, ms: result.ms } })
        return
    }

    const retryIn = RETRY_DELAYS_MS[attempts - 1]
    if (retryIn !== undefined) {
        await database.rescheduleWebhookDelivery(id, attempts, Date.now() + retryIn)
        await database.recordWebhookAttempt(row.guildID, { ok: false, status: result.status, error: result.error })
        return
    }

    // Out of retries: drop the event and count it against the endpoint.
    await database.deleteWebhookDelivery(id)
    const failedEvents = await database.recordWebhookAttempt(row.guildID, { ok: false, status: result.status, error: result.error, eventFailed: true })
    analytics.capture({ event: 'webhook_failed', guildId: row.guildID, properties: { attempts, status: result.status, error: result.error, failed_events: failedEvents } })

    if (failedEvents !== null && failedEvents >= DISABLE_AFTER_FAILED_EVENTS) {
        if (await database.disableGuildWebhook(row.guildID)) {
            analytics.capture({ event: 'webhook_disabled', guildId: row.guildID, properties: { failed_events: failedEvents } })
            await tellAdmins(row.guildID, hook, result, 'webhookDisabledTitle', 'webhookDisabledMessage')
        }
        return
    }
    await throttledNotify('webhook_failed', row.guildID, FAILURE_NOTICE_INTERVAL_MS, () =>
        tellAdmins(row.guildID, hook, result, 'webhookFailedTitle', 'webhookFailedMessage'))
}

/** Tell the server's admins about a webhook problem. Resolves whether anyone got it. */
async function tellAdmins(guildId, hook, result, titleKey, messageKey) {
    if (!resolveGuild || !notifyAdmins) return false
    const guild = await resolveGuild(guildId)
    if (!guild) return false
    const language = await new Promise(resolve => database.getServerSettings(guildId, s => resolve(s.language || 'english')))
    return notifyAdmins({
        guild,
        errorTitle: getLocale(language, titleKey),
        errorMessage: getLocale(language, messageKey, displayHost(hook.url), describeResult(language, result)),
        language
    })
}

/** One line for admins on why a request failed, e.g. "HTTP 404" or "timed out". */
function describeResult(language, result) {
    if (result.status) return `HTTP ${result.status}`
    const key = {
        timeout: 'webhookErrorTimeout',
        private_address: 'webhookErrorPrivateAddress',
        ENOTFOUND: 'webhookErrorNotFound',
        ECONNREFUSED: 'webhookErrorRefused'
    }[result.error]
    return key ? getLocale(language, key) : (result.error || 'error')
}

/** Retry whatever is due. Runs on the primary shard only. */
async function sweep() {
    if (sweeping) return
    sweeping = true
    try {
        const ids = await database.listDueWebhookDeliveries(SWEEP_BATCH)
        for (const id of ids) {
            await attemptDelivery(id).catch(e => console.error('[webhooks] retry failed:', e))
        }
    } finally {
        sweeping = false
    }
}

function startSweeper() {
    if (sweepTimer) return
    sweepTimer = setInterval(() => { sweep().catch(() => {}) }, SWEEP_INTERVAL_MS)
    sweepTimer.unref?.()
}

function stopSweeper() {
    if (sweepTimer) clearInterval(sweepTimer)
    sweepTimer = null
}

/**
 * Send a webhook.test event to the server's webhook right now, outside the queue, and
 * record the result. Resolves the delivery result, or null when no webhook is set.
 */
async function sendTest({ guild, user }) {
    const hook = await database.getGuildWebhook(guild.id)
    if (!hook) return null
    const event = buildTestEvent({ guild, user })
    const result = await deliver({
        url: hook.url,
        secret: hook.secret,
        body: JSON.stringify(event),
        eventType: event.type,
        eventId: event.id,
        allowLocalEndpoints
    })
    await database.recordWebhookAttempt(guild.id, { ok: result.ok, status: result.status, error: result.error })
    return result
}

module.exports = {
    configure,
    onVerified,
    attemptDelivery,
    sweep,
    startSweeper,
    stopSweeper,
    sendTest,
    buildVerifiedEvent,
    buildTestEvent,
    describeResult,
    allowLocalEndpoints,
    RETRY_DELAYS_MS,
    DISABLE_AFTER_FAILED_EVENTS,
    MAX_QUEUED_PER_GUILD
}
