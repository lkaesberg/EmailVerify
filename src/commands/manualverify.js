// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2021-2026 Lars Benedikt Kaesberg
//
// This file is part of EmailVerify, a Discord email verification bot.
// EmailVerify is free software: you can redistribute it and/or modify it under
// the terms of the GNU Affero General Public License as published by the Free
// Software Foundation, either version 3 of the License, or (at your option) any
// later version. See the LICENSE file for details.

const {SlashCommandBuilder} = require("@discordjs/builders");
const {MessageFlags} = require('discord.js');
const database = require("../database/Database.js");
const {getLocale} = require("../Language");
const md5hash = require("../crypto/Crypto");
const EmailUser = require("../database/EmailUser");
const ErrorNotifier = require("../utils/ErrorNotifier");
const { resolveVerificationRoles, takeEmailOwnership, displacePreviousHolders } = require("../utils/resolveVerificationRoles");

module.exports = {
    data: new SlashCommandBuilder()
        .setDefaultPermission(true)
        .setName('manualverify')
        .setDescription('Bypass email verification and manually verify a user (Admin only)')
        .addUserOption(option => option
            .setName('user')
            .setDescription('The member to verify - they will receive the verified role')
            .setRequired(true))
        .addStringOption(option => option
            .setName('email')
            .setDescription('Email address to associate')
            .setRequired(true))
        .setDefaultMemberPermissions(0),
    async execute(interaction) {
        const targetUser = interaction.options.getUser('user');
        const email = interaction.options.getString('email').trim().toLowerCase();

        await database.getServerSettings(interaction.guildId, async serverSettings => {
            if (!serverSettings.status) {
                await ErrorNotifier.notify({
                    guild: interaction.guild,
                    errorTitle: getLocale(serverSettings.language, 'errorBotNotConfiguredTitle'),
                    errorMessage: getLocale(serverSettings.language, 'errorBotNotConfiguredMessage'),
                    user: interaction.user,
                    interaction: interaction,
                    language: serverSettings.language
                });
                return;
            }

            // Resolve roles the same way the email-verification flow does: default roles
            // plus any roles mapped to domains this email matches. Fixes the old behaviour
            // that only honoured the legacy single verifiedRoleName.
            const { rolesToAdd, roleUnverified } = resolveVerificationRoles(interaction.guild, serverSettings, email);

            if (rolesToAdd.length === 0) {
                await interaction.reply({
                    content: "❌ **No role to assign.**\n\nThis email doesn't match any configured role. Set default roles with `/role add` or domain-specific roles with `/domainrole add`.",
                    flags: MessageFlags.Ephemeral
                });
                return;
            }

            const emailHash = md5hash(email);

            // Assign roles first: if that fails, nothing has changed yet (no ownership
            // moved, no previous holder displaced).
            const assignedRoleNames = [];
            const addedRoles = [];
            let verifyMember = null;
            try {
                verifyMember = await interaction.guild.members.fetch(targetUser.id);
                for (const role of rolesToAdd) {
                    await verifyMember.roles.add(role);
                    addedRoles.push(role);
                    assignedRoleNames.push(role.name);
                }
            } catch (e) {
                for (const role of addedRoles) await verifyMember?.roles.remove(role).catch(() => {});
                await interaction.reply({
                    content: `Failed to assign role to user. Make sure the user is in the server and the bot has proper permissions.\nError: ${e.message}`,
                    flags: MessageFlags.Ephemeral
                });
                return;
            }

            // Record the new holder (first role kept in the legacy field). An admin naming
            // the member and the address is the way to move an address to another account,
            // so it is taken over even where members are blocked from reusing one; only
            // 'allow' leaves the other holders verified. The write reports whose record it
            // replaced, so a verification of the same address running at the same time is
            // displaced below, not left verified.
            const primaryRoleId = (serverSettings.defaultRoles && serverSettings.defaultRoles[0]) || rolesToAdd[0].id || '';
            const duplicateMode = serverSettings.duplicateMode === 'allow' ? 'allow' : 'replace';
            const { owned, previousHolderIds } = await takeEmailOwnership(new EmailUser(emailHash, targetUser.id, interaction.guildId, primaryRoleId, 0), duplicateMode);
            if (!owned) {
                for (const role of addedRoles) await verifyMember.roles.remove(role).catch(() => {});
                await interaction.reply({ content: "❌ Could not save the verification. No roles were changed.", flags: MessageFlags.Ephemeral });
                return;
            }
            if (roleUnverified) {
                await verifyMember.roles.remove(roleUnverified).catch(() => {});
            }

            // Only now unverify whoever held this email before
            displacePreviousHolders(interaction.guild, previousHolderIds, rolesToAdd, roleUnverified, serverSettings.language)
                .catch(e => console.error('Error displacing previous email holder:', e));

            // Log to the log channel if configured
            try {
                if (serverSettings.logChannel !== "") {
                    const logChannel = interaction.guild.channels.cache.get(serverSettings.logChannel);
                    if (logChannel) {
                        logChannel.send({
                            content: `🔧 <@${targetUser.id}> → \`${email}\` (by <@${interaction.user.id}>)`,
                            allowedMentions: { users: [targetUser.id, interaction.user.id] }
                        }).catch(() => {});
                    }
                }
            } catch {}

            const takenOverFrom = previousHolderIds.length > 0
                ? `\n♻️ **Taken over from:** ${previousHolderIds.map(id => `<@${id}>`).join(', ')}`
                : '';
            await interaction.reply({
                content: `✅ **Manual verification complete!**\n\n👤 **User:** <@${targetUser.id}>\n📧 **Email:** \`${email}\`\n🎭 **Roles:** ${assignedRoleNames.map(n => `\`${n}\``).join(', ') || '—'}${takenOverFrom}`,
                flags: MessageFlags.Ephemeral
            });
        });
    }
};

