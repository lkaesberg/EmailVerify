// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2021-2026 Lars Benedikt Kaesberg
//
// This file is part of EmailVerify, a Discord email verification bot.
// EmailVerify is free software: you can redistribute it and/or modify it under
// the terms of the GNU Affero General Public License as published by the Free
// Software Foundation, either version 3 of the License, or (at your option) any
// later version. See the LICENSE file for details.

const { SlashCommandBuilder } = require("@discordjs/builders");
const { MessageFlags, EmbedBuilder } = require('discord.js');
const database = require("../database/Database.js");
const { languages, getLocale } = require("../Language");
const premiumManager = require("../premium/PremiumManager");

module.exports = {
    data: new SlashCommandBuilder()
        .setName('settings')
        .setDescription('Configure bot settings for your server')
        .addSubcommand(subcommand =>
            subcommand
                .setName('language')
                .setDescription('Change the language for bot messages and verification prompts')
                .addStringOption(option =>
                    option
                        .setName('language')
                        .setDescription('Select a language')
                        .setRequired(true)
                        .addChoices(...[...languages.keys()].map(value => ({
                            name: value.charAt(0).toUpperCase() + value.slice(1),
                            value: value
                        })))
                )
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('log-channel')
                .setDescription('Set a channel to log verification events')
                .addChannelOption(option =>
                    option
                        .setName('channel')
                        .setDescription('Channel for verification logs (leave empty to disable)')
                        .setRequired(false)
                )
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('verify-message')
                .setDescription('Customize the message shown in the verification form')
                .addStringOption(option =>
                    option
                        .setName('message')
                        .setDescription('Custom message for verification emails (leave empty to use default)')
                        .setRequired(false)
                )
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('auto-verify')
                .setDescription('Automatically prompt new members to verify when they join')
                .addBooleanOption(option =>
                    option
                        .setName('enable')
                        .setDescription('Enable or disable auto-verify prompts for new members')
                        .setRequired(true)
                )
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('auto-unverified')
                .setDescription('Automatically assign the unverified role to new members')
                .addBooleanOption(option =>
                    option
                        .setName('enable')
                        .setDescription('Enable or disable auto-assignment of unverified role')
                        .setRequired(true)
                )
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('email-style')
                .setDescription('Choose how verification emails are rendered (plain text or HTML)')
                .addStringOption(option =>
                    option
                        .setName('style')
                        .setDescription('plain = text only (default, best delivery), styled = HTML (Outlook may file it as junk)')
                        .setRequired(true)
                        .addChoices(
                            { name: 'plain', value: 'plain' },
                            { name: 'styled', value: 'styled' }
                        )
                )
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('duplicate-emails')
                .setDescription('Choose what happens when a member verifies with an email another member already used')
                .addStringOption(option =>
                    option
                        .setName('mode')
                        .setDescription('replace = new member takes it over (default), block = refused, allow = both stay verified')
                        .setRequired(true)
                        .addChoices(
                            { name: 'replace', value: 'replace' },
                            { name: 'block', value: 'block' },
                            { name: 'allow', value: 'allow' }
                        )
                )
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('mail-mode')
                .setDescription('Choose mail delivery: free 25/month self-SMTP, or premium ZeptoMail paid per credit')
                .addStringOption(option =>
                    option
                        .setName('mode')
                        .setDescription('free = 25 self-SMTP sends/month, zeptomail = every send via ZeptoMail (1 credit each)')
                        .setRequired(true)
                        .addChoices(
                            { name: 'free', value: 'free' },
                            { name: 'zeptomail', value: 'zeptomail' }
                        )
                )
        )
        .setDefaultMemberPermissions(0),

    async execute(interaction) {
        const subcommand = interaction.options.getSubcommand();

        await database.getServerSettings(interaction.guildId, async serverSettings => {
            if (subcommand === 'language') {
                const language = interaction.options.getString('language', true);
                serverSettings.language = language;
                database.updateServerSettings(interaction.guildId, serverSettings);
                
                await interaction.reply({
                    content: `🌐 **Language changed to:** ${language.charAt(0).toUpperCase() + language.slice(1)}\n\nAll bot messages will now be displayed in this language.`,
                    flags: MessageFlags.Ephemeral
                });
                return;
            }

            if (subcommand === 'log-channel') {
                const logChannel = interaction.options.getChannel('channel');
                
                if (!logChannel) {
                    serverSettings.logChannel = "";
                    database.updateServerSettings(interaction.guildId, serverSettings);
                    await interaction.reply({
                        content: "📝 **Verification logging disabled.**\n\nVerification events will no longer be logged to a channel.",
                        flags: MessageFlags.Ephemeral
                    });
                } else {
                    serverSettings.logChannel = logChannel.id;
                    database.updateServerSettings(interaction.guildId, serverSettings);
                    await interaction.reply({
                        content: `📝 **Log channel set to:** <#${logChannel.id}>\n\nVerification events will be logged to this channel, including:\n• User email verifications\n• Manual verifications by admins`,
                        flags: MessageFlags.Ephemeral
                    });
                }
                return;
            }

            if (subcommand === 'verify-message') {
                const verifyMessage = interaction.options.getString('message');
                
                if (!verifyMessage) {
                    serverSettings.verifyMessage = "";
                    database.updateServerSettings(interaction.guildId, serverSettings);
                    await interaction.reply({
                        content: "✉️ **Custom verify message removed.**\n\nThe verification form will show the default text again.",
                        flags: MessageFlags.Ephemeral
                    });
                } else {
                    serverSettings.verifyMessage = verifyMessage;
                    database.updateServerSettings(interaction.guildId, serverSettings);
                    await interaction.reply({
                        content: `✉️ **Custom verify message set:**\n"${verifyMessage}"\n\nMembers see this message in the verification form when they enter their email.`,
                        flags: MessageFlags.Ephemeral
                    });
                }
                return;
            }

            if (subcommand === 'auto-verify') {
                const enable = interaction.options.getBoolean('enable', true);
                serverSettings.autoVerify = +enable;
                database.updateServerSettings(interaction.guildId, serverSettings);
                
                if (enable) {
                    await interaction.reply({
                        content: "✅ **Auto-verify enabled!**\n\nNew members will automatically receive a verification prompt when they join the server.",
                        flags: MessageFlags.Ephemeral
                    });
                } else {
                    await interaction.reply({
                        content: "❌ **Auto-verify disabled.**\n\nNew members will need to use `/verify` or click a verification button to start the verification process.",
                        flags: MessageFlags.Ephemeral
                    });
                }
                return;
            }

            if (subcommand === 'auto-unverified') {
                const enable = interaction.options.getBoolean('enable', true);

                if (enable) {
                    // Without an unverified role the flag would be stored and then do
                    // nothing on join, so it needs the role first.
                    const roleUnverified = interaction.guild.roles.cache.find(r => r.id === serverSettings.unverifiedRoleName);
                    if (!roleUnverified) {
                        await interaction.reply({
                            content: "❌ **No unverified role is configured.**\n\nUse `/role unverified` to set one first, then run this command again.",
                            flags: MessageFlags.Ephemeral
                        });
                        return;
                    }
                    serverSettings.autoAddUnverified = 1;
                    database.updateServerSettings(interaction.guildId, serverSettings);
                    await interaction.reply({
                        content: `✅ **Auto-assign unverified role enabled!**\n\nNew members will automatically receive the **${roleUnverified.name}** role when they join.`,
                        flags: MessageFlags.Ephemeral
                    });
                } else {
                    serverSettings.autoAddUnverified = 0;
                    database.updateServerSettings(interaction.guildId, serverSettings);
                    await interaction.reply({
                        content: "❌ **Auto-assign unverified role disabled.**\n\nNew members will not automatically receive the unverified role.",
                        flags: MessageFlags.Ephemeral
                    });
                }
                return;
            }

            if (subcommand === 'mail-mode') {
                const language = serverSettings.language || 'english';
                const mode = interaction.options.getString('mode', true);

                if (!premiumManager.enabled) {
                    await interaction.reply({
                        content: getLocale(language, 'premiumNotEnabled'),
                        flags: MessageFlags.Ephemeral
                    });
                    return;
                }

                if (mode === 'zeptomail' && !premiumManager.zeptoConfigured) {
                    await interaction.reply({
                        content: getLocale(language, 'mailModeZeptoUnavailable'),
                        flags: MessageFlags.Ephemeral
                    });
                    return;
                }

                const premium = await database.getGuildPremium(interaction.guildId);
                if (mode === 'zeptomail' && premium.bonusCredits <= 0) {
                    const embed = new EmbedBuilder()
                        .setTitle(getLocale(language, 'mailModeZeptoNoCreditsTitle'))
                        .setDescription(getLocale(language, 'mailModeZeptoNoCreditsDescription'))
                        .setColor(0xFFA500);
                    await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
                    return;
                }

                await database.setGuildMailMode(interaction.guildId, mode);

                const titleKey = mode === 'zeptomail' ? 'mailModeSetZeptoTitle' : 'mailModeSetFreeTitle';
                const descKey = mode === 'zeptomail' ? 'mailModeSetZeptoDescription' : 'mailModeSetFreeDescription';
                const descVars = mode === 'zeptomail'
                    ? [premium.bonusCredits.toString()]
                    : [premiumManager.freeMonthlyLimit.toString()];
                const embed = new EmbedBuilder()
                    .setTitle(getLocale(language, titleKey))
                    .setDescription(getLocale(language, descKey, ...descVars))
                    .setColor(mode === 'zeptomail' ? 0x5865F2 : 0x57F287);
                await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
                return;
            }

            if (subcommand === 'duplicate-emails') {
                const language = serverSettings.language || 'english';
                const mode = interaction.options.getString('mode', true);

                // Applies to verifications from now on: members who already share an
                // address keep their roles until one of them (or someone else) verifies
                // with it again under the new mode.
                serverSettings.duplicateMode = mode;
                database.updateServerSettings(interaction.guildId, serverSettings);

                const key = { replace: 'Replace', block: 'Block', allow: 'Allow' }[mode];
                const confirmEmbed = new EmbedBuilder()
                    .setTitle(getLocale(language, `duplicateModeSet${key}Title`))
                    .setDescription(getLocale(language, `duplicateModeSet${key}Description`))
                    .setColor(0x57F287);
                await interaction.reply({ embeds: [confirmEmbed], flags: MessageFlags.Ephemeral });
                return;
            }

            if (subcommand === 'email-style') {
                const language = serverSettings.language || 'english';
                const style = interaction.options.getString('style', true);

                serverSettings.emailStyle = style;
                database.updateServerSettings(interaction.guildId, serverSettings);

                const titleKey = style === 'styled' ? 'emailStyleSetStyledTitle' : 'emailStyleSetPlainTitle';
                const descKey = style === 'styled' ? 'emailStyleSetStyledDescription' : 'emailStyleSetPlainDescription';
                const confirmEmbed = new EmbedBuilder()
                    .setTitle(getLocale(language, titleKey))
                    .setDescription(getLocale(language, descKey))
                    .setColor(0x57F287);
                await interaction.reply({ embeds: [confirmEmbed], flags: MessageFlags.Ephemeral });
            }
        });
    }
};
