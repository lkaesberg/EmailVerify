// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2021-2026 Lars Benedikt Kaesberg
//
// This file is part of EmailVerify, a Discord email verification bot.
// EmailVerify is free software: you can redistribute it and/or modify it under
// the terms of the GNU Affero General Public License as published by the Free
// Software Foundation, either version 3 of the License, or (at your option) any
// later version. See the LICENSE file for details.

// /webhook: send every verification on this server to a URL (Pro). The delivery
// itself lives in src/webhooks/; this command only sets, tests, shows and removes it.

const { SlashCommandBuilder } = require('@discordjs/builders')
const { MessageFlags, EmbedBuilder } = require('discord.js')
const database = require('../database/Database')
const { getLocale } = require('../Language')
const premiumManager = require('../premium/PremiumManager')
const { buildPlanButtons } = require('../utils/premiumButtons')
const analytics = require('../utils/Analytics')
const { validateWebhookUrl, checkHost, displayHost, generateSecret } = require('../webhooks/WebhookDelivery')
const verificationWebhooks = require('../webhooks/VerificationWebhooks')

// Why a URL was refused → the message that says so.
const URL_REASON_KEYS = {
    invalid: 'webhookInvalidUrl',
    too_long: 'webhookTooLong',
    not_https: 'webhookNotHttps',
    credentials: 'webhookCredentials',
    discord_webhook: 'webhookDiscordUrl',
    private_address: 'webhookPrivateAddress'
}

const discordTime = (ms, style) => `<t:${Math.floor(ms / 1000)}:${style}>`

module.exports = {
    data: new SlashCommandBuilder()
        .setName('webhook')
        .setDescription('Send every verification to Zapier, Make or your own systems (Pro)')
        .addSubcommand(sub =>
            sub
                .setName('set')
                .setDescription('Send verifications to this URL (issues a new signing secret)')
                .addStringOption(option =>
                    option
                        .setName('url')
                        .setDescription('Your endpoint, starting with https://')
                        .setRequired(true)
                        .setMaxLength(2048)
                )
        )
        .addSubcommand(sub =>
            sub
                .setName('test')
                .setDescription('Send a sample event to the webhook now')
        )
        .addSubcommand(sub =>
            sub
                .setName('status')
                .setDescription('Show where verifications go and whether delivery works')
        )
        .addSubcommand(sub =>
            sub
                .setName('remove')
                .setDescription('Stop sending verifications to the webhook')
        )
        .setDefaultMemberPermissions(0),

    async execute(interaction) {
        const subcommand = interaction.options.getSubcommand()
        const guildId = interaction.guildId

        const language = await new Promise(resolve =>
            database.getServerSettings(guildId, s => resolve(s.language || 'english'))
        )
        const reply = (payload) => interaction.reply({ ...payload, flags: MessageFlags.Ephemeral }).catch(() => {})

        // Removing must stay possible after the subscription ends; everything else is Pro.
        if (subcommand !== 'remove') {
            const check = await premiumManager.canUseApiFeature(guildId, interaction.entitlements)
            if (!check.allowed) {
                const premiumStatus = await premiumManager.getPremiumStatus(guildId, interaction.entitlements)
                const components = buildPlanButtons(premiumStatus, { context: 'apiRequired' })
                const embed = new EmbedBuilder()
                    .setTitle(getLocale(language, 'webhookTierRequiredTitle'))
                    .setDescription(getLocale(language, 'webhookTierRequiredDescription'))
                    .setColor(0xFFA500)
                analytics.capture({
                    event: 'webhook_denied',
                    userId: interaction.user?.id || null,
                    guildId,
                    guild: interaction.guild,
                    properties: { reason: 'tier2_required', subcommand }
                })
                await reply({ embeds: [embed], components })
                return
            }
        }

        if (subcommand === 'set') {
            const allowLocalEndpoints = verificationWebhooks.allowLocalEndpoints
            const checked = validateWebhookUrl(interaction.options.getString('url'), { allowLocalEndpoints })
            if (!checked.ok) {
                await reply({ content: getLocale(language, URL_REASON_KEYS[checked.reason] || 'webhookInvalidUrl') })
                return
            }
            // The DNS lookup can take a moment.
            await interaction.deferReply({ flags: MessageFlags.Ephemeral }).catch(() => {})
            const host = await checkHost(checked.url, { allowLocalEndpoints })
            if (!host.ok) {
                const content = host.reason === 'private_address'
                    ? getLocale(language, 'webhookPrivateAddress')
                    : getLocale(language, 'webhookHostNotFound', displayHost(checked.url))
                await interaction.editReply({ content }).catch(() => {})
                return
            }

            const secret = generateSecret()
            try {
                await database.setGuildWebhook(guildId, checked.url, secret, interaction.user.id)
            } catch (e) {
                console.error('[webhook] Failed to store webhook:', e)
                await interaction.editReply({ content: getLocale(language, 'webhookStoreError') }).catch(() => {})
                return
            }

            const embed = new EmbedBuilder()
                .setTitle(getLocale(language, 'webhookSetTitle'))
                .setDescription(getLocale(language, 'webhookSetDescription', displayHost(checked.url)))
                .addFields(
                    { name: getLocale(language, 'webhookFieldSecret'), value: `\`\`\`\n${secret}\n\`\`\``, inline: false },
                    { name: getLocale(language, 'webhookFieldNextStep'), value: getLocale(language, 'webhookNextStepValue'), inline: false },
                    { name: getLocale(language, 'webhookFieldDocs'), value: getLocale(language, 'webhookDocsValue'), inline: false }
                )
                .setColor(0x57F287)
            analytics.capture({
                event: 'webhook_set',
                userId: interaction.user?.id || null,
                guildId,
                guild: interaction.guild,
                properties: { host: displayHost(checked.url) }
            })
            await interaction.editReply({ embeds: [embed] }).catch(() => {})
            return
        }

        if (subcommand === 'test') {
            await interaction.deferReply({ flags: MessageFlags.Ephemeral }).catch(() => {})
            const hook = await database.getGuildWebhook(guildId)
            if (!hook) {
                await interaction.editReply({ content: getLocale(language, 'webhookNone') }).catch(() => {})
                return
            }
            const result = await verificationWebhooks.sendTest({ guild: interaction.guild, user: interaction.user })
            analytics.capture({
                event: 'webhook_test',
                userId: interaction.user?.id || null,
                guildId,
                guild: interaction.guild,
                properties: { ok: result.ok, status: result.status, error: result.error, ms: result.ms }
            })
            const content = result.ok
                ? getLocale(language, 'webhookTestSuccess', displayHost(hook.url), String(result.status), String(result.ms))
                : getLocale(language, 'webhookTestFailed', displayHost(hook.url), verificationWebhooks.describeResult(language, result))
            await interaction.editReply({ content }).catch(() => {})
            return
        }

        if (subcommand === 'status') {
            const hook = await database.getGuildWebhook(guildId)
            if (!hook) {
                await reply({ content: getLocale(language, 'webhookNone') })
                return
            }
            const never = getLocale(language, 'webhookNever')
            const lastAttempt = hook.lastAttemptAt
                ? `${discordTime(hook.lastAttemptAt, 'R')} · ${hook.lastStatus ? `HTTP ${hook.lastStatus}` : verificationWebhooks.describeResult(language, { status: null, error: hook.lastError })}`
                : never
            const state = hook.disabledAt
                ? getLocale(language, 'webhookStateDisabled', discordTime(hook.disabledAt, 'R'))
                : getLocale(language, 'webhookStateActive')
            const embed = new EmbedBuilder()
                .setTitle(getLocale(language, 'webhookStatusTitle'))
                .addFields(
                    { name: getLocale(language, 'webhookFieldEndpoint'), value: `\`${displayHost(hook.url)}\``, inline: true },
                    { name: getLocale(language, 'webhookFieldState'), value: state, inline: true },
                    { name: getLocale(language, 'webhookFieldQueued'), value: String(await database.countWebhookDeliveries(guildId)), inline: true },
                    { name: getLocale(language, 'webhookFieldLastAttempt'), value: lastAttempt, inline: true },
                    { name: getLocale(language, 'webhookFieldLastSuccess'), value: hook.lastSuccessAt ? discordTime(hook.lastSuccessAt, 'R') : never, inline: true }
                )
                .setColor(hook.disabledAt ? 0xED4245 : 0x5865F2)
            await reply({ embeds: [embed] })
            return
        }

        if (subcommand === 'remove') {
            const existed = await database.deleteGuildWebhook(guildId)
            analytics.capture({
                event: 'webhook_removed',
                userId: interaction.user?.id || null,
                guildId,
                guild: interaction.guild,
                properties: { existed }
            })
            await reply({ content: getLocale(language, existed ? 'webhookRemoved' : 'webhookNoneToRemove') })
        }
    }
}
