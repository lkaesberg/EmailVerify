// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2021-2026 Lars Benedikt Kaesberg
//
// This file is part of EmailVerify, a Discord email verification bot.
// EmailVerify is free software: you can redistribute it and/or modify it under
// the terms of the GNU Affero General Public License as published by the Free
// Software Foundation, either version 3 of the License, or (at your option) any
// later version. See the LICENSE file for details.

const { getMatchingDomainPatterns } = require('./wildcardMatch')
const { getLocale } = require('../Language')
const database = require('../database/Database')

/**
 * Resolve which roles a verified member should receive, given the guild config
 * and the email they verified with. Combines the always-on default roles with
 * any roles mapped to domain patterns the email matches, deduplicates them, and
 * resolves them to live role objects (dropping any that no longer exist).
 *
 * This is the single source of truth for verification role assignment, shared by
 * the email-verification flow and `/manualverify` so both honour defaultRoles and
 * domainRoles identically. The guild's roles cache must be populated.
 *
 * @param {import('discord.js').Guild} guild
 * @param {Object} serverSettings - parsed ServerSettings (defaultRoles, domainRoles, unverifiedRoleName)
 * @param {string} email - lowercased email address used for verification
 * @returns {{ rolesToAdd: import('discord.js').Role[], roleUnverified: import('discord.js').Role|null }}
 */
function resolveVerificationRoles(guild, serverSettings, email) {
    const defaultRoles = serverSettings.defaultRoles || []
    const domainRoles = serverSettings.domainRoles || {}

    const matchingPatterns = getMatchingDomainPatterns(email, Object.keys(domainRoles))
    const domainRoleIds = []
    for (const pattern of matchingPatterns) {
        if (domainRoles[pattern]) {
            domainRoleIds.push(...domainRoles[pattern])
        }
    }

    const allRoleIds = [...new Set([...defaultRoles, ...domainRoleIds])]
    const rolesToAdd = allRoleIds
        .map(id => guild.roles.cache.get(id))
        .filter(role => role !== undefined)

    const roleUnverified = serverSettings.unverifiedRoleName
        ? (guild.roles.cache.find(role => role.id === serverSettings.unverifiedRoleName) || null)
        : null

    return { rolesToAdd, roleUnverified }
}

/**
 * Record `emailUser.userID` as a holder of the address in the guild under the guild's
 * duplicate mode (ServerSettings.duplicateMode, set with /settings duplicate-emails) and
 * report what that did to the other holders. See Database.claimEmail for how each mode
 * stays correct when two members verify one address at the same time.
 *
 * Call it after the new holder's roles are assigned, and displace the returned
 * previous holders only after it succeeds.
 *
 * @param {import('../database/EmailUser')} emailUser
 * @param {'replace'|'block'|'allow'} [mode='replace']
 * @returns {Promise<{ owned: boolean, blocked: boolean, previousHolderIds: string[] }>}
 *   owned is false when nothing was written: on a DB error, or (blocked) because the
 *   mode is 'block' and another member holds the address. previousHolderIds are the
 *   members 'replace' took the address from.
 */
async function takeEmailOwnership(emailUser, mode = 'replace') {
    const { status, displaced } = await database.claimEmail(emailUser, mode)
    return { owned: status === 'ok', blocked: status === 'blocked', previousHolderIds: displaced }
}

/**
 * Unverify the previous holders of an email once the new owner has their roles and the
 * ownership change is stored: strip the verification roles, re-apply the unverified
 * role, and DM them why. Shared by the email-verification flow and `/manualverify`.
 *
 * A previous holder who still owns another address in this guild is skipped: they are
 * still verified through that one, and stripping roles would leave them unverified
 * with a valid record.
 *
 * @param {import('discord.js').Guild} guild
 * @param {string[]} previousUserIds - from takeEmailOwnership
 * @param {import('discord.js').Role[]} rolesToAdd - roles the new verification grants (removed from the previous holders)
 * @param {import('discord.js').Role|null} roleUnverified
 * @param {string} language - guild language for the DM
 */
async function displacePreviousHolders(guild, previousUserIds, rolesToAdd, roleUnverified, language) {
    for (const previousUserId of previousUserIds) {
        if (await database.userHasEmailInGuild(previousUserId, guild.id)) continue
        const member = await guild.members.fetch(previousUserId).catch(() => null)
        if (!member) continue
        for (const role of rolesToAdd) {
            await member.roles.remove(role).catch(() => {})
        }
        if (roleUnverified) {
            await member.roles.add(roleUnverified).catch(() => {})
        }
        member.send(getLocale(language, 'unverifiedByOtherDm', guild.name)).catch(() => {})
    }
}

module.exports = { resolveVerificationRoles, takeEmailOwnership, displacePreviousHolders }
