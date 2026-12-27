---
title: Auftragsverarbeitungsvertrag (AVV / DPA) — EmailVerify Bot
description: Auftragsverarbeitungsvertrag nach Art. 28 DSGVO für Server-Betreiber, die EmailVerify nutzen, mit Subunternehmern und technisch-organisatorischen Maßnahmen.
---

# Auftragsverarbeitungsvertrag (AVV)

**gemäß Art. 28 DSGVO** — **Stand:** 27. Dezember 2026

Dieser Auftragsverarbeitungsvertrag (im Folgenden "AVV") gilt für Betreiber von
Discord-Servern (z. B. Unternehmen, Hochschulen, Organisationen), die den
Discord-Bot **EmailVerify** einsetzen, um die Mitglieder ihres Servers per
E-Mail zu verifizieren, und dabei als Verantwortliche im Sinne der DSGVO
handeln.

**Vertragsparteien:**

- der jeweilige Server-Betreiber (im Folgenden **"Auftraggeber"** —
  Verantwortlicher im Sinne des Art. 4 Nr. 7 DSGVO), und
- **WKSolutions GbR**, Siedlungsweg 24, 37124 Rosdorf, Deutschland, vertreten
  durch die Gesellschafter Jan Philip Wahle und Lars Benedikt Kaesberg
  (im Folgenden **"Auftragnehmer"** — Auftragsverarbeiter im Sinne des
  Art. 4 Nr. 8 DSGVO). Kontakt: [contact@wksolutions.de](mailto:contact@wksolutions.de)

**Abschluss:** Dieser AVV ist Bestandteil des Vertrags über die Nutzung des
Bots ([AGB § 1](agb.md)). Er kommt mit jedem Auftraggeber in elektronischem
Format zustande (Art. 28 Abs. 9 DSGVO), sobald dieser den Bot auf seinem Server
einsetzt; eine gesonderte Erklärung ist nicht nötig. Wer eine Bestätigung
wünscht, sendet eine E-Mail mit seinem Namen bzw. seiner Organisation und der
Discord-Server-ID an [contact@wksolutions.de](mailto:contact@wksolutions.de)
und erhält eine Bestätigung mit Datum und Fassung dieses AVV. Auf Wunsch
stellen wir eine unterzeichnete PDF-Fassung bereit.

## § 1 Gegenstand und Dauer des Auftrags

1. Gegenstand des Auftrags ist die E-Mail-basierte Verifizierung der Mitglieder
   des Discord-Servers des Auftraggebers durch den Bot EmailVerify,
   einschließlich des Versands von Verifizierungs-E-Mails, der Speicherung
   der Verifizierungszuordnungen und, soweit der Auftraggeber diese Funktionen
   einrichtet, der Protokollierung im Log-Kanal, des CSV-Exports und der
   Zustellung von Verifizierungs-Webhooks. Grundlage ist der Hauptvertrag
   (Nutzung des Bots gemäß [AGB](agb.md) und
   [Nutzungsbedingungen](terms.md)).
2. Die Dauer des Auftrags entspricht der Dauer des Hauptvertrags. Der AVV endet
   automatisch, wenn der Bot vom Server des Auftraggebers entfernt wird oder
   der Auftraggeber die Server-Daten löscht (siehe § 9).
3. Der Auftraggeber ist für die Rechtmäßigkeit der Verarbeitung verantwortlich,
   insbesondere für die Rechtsgrundlage der Verifizierung, für die Information
   der Mitglieder (Art. 13, 14 DSGVO) und für die Empfänger, an die er Daten
   über Log-Kanal, Export oder Webhook gelangen lässt.

## § 2 Art der Daten und Kreis der Betroffenen (Anlage 1)

**Art der verarbeiteten Daten:**

- Discord-Nutzer-IDs und Server-ID (Guild-ID),
- E-Mail-Adressen der zu verifizierenden Mitglieder:
    - im dauerhaften Verifizierungsdatensatz nur als kryptografischer Hash,
      zusammen mit Nutzer-ID, Server-ID und vergebener Rolle,
    - im Klartext für den Versand der Verifizierungs-E-Mail,
    - im Klartext zusammen mit dem Bestätigungscode, bis die Verifizierung
      abgeschlossen oder der Code abgelaufen ist (Gültigkeit 15 Minuten;
      abgelaufene Einträge werden spätestens beim nächsten Aufräumlauf, alle
      30 Minuten, gelöscht),
    - im Klartext in den Nachrichten des Log-Kanals, wenn der Auftraggeber
      einen eingerichtet hat, und im CSV-Export dieser Nachrichten,
    - im Klartext in Verifizierungs-Webhooks, wenn der Auftraggeber einen
      eingerichtet hat (Aufbewahrung bis zur Zustellung, höchstens etwa
      zweieinhalb Stunden),
    - im Klartext im technischen Versandprotokoll des Bots,
- Discord-Nutzernamen sowie IDs und Namen der vergebenen Rollen (in
  Webhook-Ereignissen und im CSV-Export),
- vom Auftraggeber konfigurierte Daten: Verifizierungs-Domains, Rollen-IDs,
  Log-Kanal, optionale Sperrliste (Adressen oder Muster im Klartext),
  optionale Allowlist (gehasht), Webhook-URL und -Secret, API-Token (nur als
  Hash) sowie die Discord-Nutzer-IDs der Administratoren, die Token oder
  Webhook angelegt oder Fehlerbenachrichtigungen aktiviert haben,
- aggregierte, nicht nutzerbezogene Verifizierungs-Statistiken,
- technische Protokolldaten (Server- und Mail-Logs, Löschung nach spätestens
  30 Tagen).

**Kreis der Betroffenen:**

- Mitglieder und Beitrittskandidaten des Discord-Servers des Auftraggebers
  (z. B. Kunden, Mitarbeitende, Studierende, Community-Mitglieder),
- Personen, deren Adressen der Auftraggeber in eine Allowlist oder Sperrliste
  aufnimmt,
- Administratoren des Auftraggebers.

**Nicht Gegenstand dieses AVV (Verarbeitung in eigener Verantwortung des
Auftragnehmers):**

- **Nutzungsanalyse:** Zum Betrieb, zur Fehleranalyse und zur Verbesserung des
  Bots erfasst der Auftragnehmer Nutzungsereignisse (z. B. „Verifizierung
  gestartet", „Befehl verwendet", „E-Mail versendet", „Mitglied beigetreten")
  mit Server-ID, Servername und Mitgliederzahl. Discord-Nutzer-IDs werden dabei
  ausschließlich als gesalzener SHA-256-Hash (Pseudonym) übertragen,
  **E-Mail-Adressen nie**. Diese Verarbeitung erfolgt in eigener Verantwortung
  des Auftragnehmers auf Grundlage seines berechtigten Interesses (Art. 6
  Abs. 1 lit. f DSGVO) und ist in der [Datenschutzerklärung](datenschutz.md)
  (Abschnitt 2.5) beschrieben. Eingesetzt wird **PostHog Inc.** (San Francisco,
  USA) als Auftragsverarbeiter des Auftragnehmers, mit Datenhaltung in
  Rechenzentren in der EU; eine Verarbeitung in den USA ist möglich und durch
  die Zertifizierung von PostHog nach dem EU-US Data Privacy Framework sowie
  zusätzlich durch EU-Standardvertragsklauseln (Modul 2) abgesichert. Die
  Ereignisse werden bis zu sieben Jahre gespeichert und sind von der Löschung
  nach § 9 ausgenommen; auf Anfrage einer betroffenen Person löscht der
  Auftragnehmer deren Ereignisse.
- **Abstimmungen und Einrichtungs-Erinnerungen:** Stimmen von Mitgliedern auf
  Bot-Listen (top.gg, discordbotlist.com) sowie Erinnerungen an die Person, die
  den Bot hinzugefügt hat, verarbeitet der Auftragnehmer ebenfalls in eigener
  Verantwortung (Datenschutzerklärung, Abschnitte 2.2 und 2.6).
- **Käufe:** Kauf- und Einlösedaten (Datenschutzerklärung, Abschnitt 2.3)
  verarbeitet der Auftragnehmer als Verkäufer in eigener Verantwortung.

## § 3 Ort der Verarbeitung, Drittlandsübermittlung

1. Die Verarbeitung im Auftrag findet in Mitgliedstaaten der Europäischen Union
   statt: Hosting und eigener SMTP-Server im Hetzner-Rechenzentrum
   Helsinki, Finnland; optionaler E-Mail-Versand über den EU-Endpunkt von Zoho
   ZeptoMail (`api.zeptomail.eu`, Datenresidenz EU). Einzige Ausnahme ist
   Cloudflare (§ 7): Anfragen an die Allowlist-API unter
   `stats.getemailverified.com` werden über das Netzwerk der Cloudflare, Inc.
   (USA) geleitet.
2. Eine darüber hinausgehende Verlagerung in ein Drittland erfolgt nur mit
   vorheriger Zustimmung des Auftraggebers und unter den Voraussetzungen der
   Art. 44 ff. DSGVO.
3. **Hinweis zu Discord:** Die Discord-Plattform selbst (Discord, Inc., USA)
   ist kein Subunternehmer des Auftragnehmers, sondern die vom Auftraggeber
   gewählte Plattform, auf der der Server betrieben wird. Für die
   Datenverarbeitung durch Discord gelten die Vereinbarungen zwischen dem
   Auftraggeber und Discord. Richtet der Auftraggeber einen Log-Kanal ein,
   schreibt der Bot die Log-Nachrichten auf seine Weisung in diesen
   Discord-Kanal; sie liegen dann bei Discord, und über ihre Löschung
   entscheidet der Auftraggeber.
4. **Hinweis zu Webhooks:** Verifizierungs-Webhooks sendet der Bot an die vom
   Auftraggeber bestimmte URL. Für den Empfänger und dessen Standort ist der
   Auftraggeber verantwortlich.
5. Für die Nutzungsanalyse in eigener Verantwortung des Auftragnehmers
   (PostHog, mögliche Verarbeitung in den USA) gilt § 2 letzter Absatz.

## § 4 Weisungsrecht des Auftraggebers

1. Der Auftragnehmer verarbeitet personenbezogene Daten ausschließlich im
   Rahmen der getroffenen Vereinbarungen und auf dokumentierte Weisung des
   Auftraggebers, auch in Bezug auf Übermittlungen in ein Drittland. Weisungen
   werden über die Konfigurationsbefehle des Bots (z. B. Domains, Rollen,
   Log-Kanal, Export, Webhook, Löschbefehle) sowie in Textform per E-Mail
   erteilt.
2. Der Auftragnehmer informiert den Auftraggeber unverzüglich, wenn er der
   Auffassung ist, dass eine Weisung gegen die DSGVO oder andere
   Datenschutzvorschriften verstößt (Art. 28 Abs. 3 Satz 3 DSGVO).

## § 5 Vertraulichkeit

Der Auftragnehmer setzt nur Personen ein, die zur Vertraulichkeit verpflichtet
wurden und mit den für sie relevanten Datenschutzbestimmungen vertraut sind
(Art. 28 Abs. 3 lit. b DSGVO). Die Vertraulichkeitsverpflichtung besteht nach
Beendigung des Auftrags fort. Ein Datenschutzbeauftragter ist gesetzlich nicht
erforderlich (§ 38 BDSG).

## § 6 Technische und organisatorische Maßnahmen (Anlage 2)

Der Auftragnehmer trifft insbesondere folgende Maßnahmen nach Art. 32 DSGVO:

- **Verschlüsselung:** Übertragung der Verifizierungs-E-Mails und aller
  API-Verbindungen ausschließlich verschlüsselt (TLS/STARTTLS bzw. HTTPS);
  die Bot-Datenbank wird verschlüsselt gespeichert (SQLCipher, AES-256).
- **Pseudonymisierung / Datenminimierung:** Im dauerhaften
  Verifizierungsdatensatz werden E-Mail-Adressen nur als kryptografischer Hash
  gespeichert; im Klartext verarbeitet der Bot sie nur in den in § 2 genannten
  Fällen.
- **Zugangs- und Zugriffskontrolle:** Zugriff auf den Server nur durch die
  Gesellschafter über SSH mit Schlüssel-Authentifizierung; Zugriff auf
  Verwaltungsoberflächen mit Zwei-Faktor-Authentifizierung.
- **Löschkonzept:** Technische Logs werden nach spätestens 30 Tagen gelöscht;
  Betroffene können ihre Daten per `/data delete-user`, der Auftraggeber alle
  Server-Daten per `/data delete-server` jederzeit selbst löschen.
- **Verfügbarkeit:** Betrieb in einem ISO-27001-zertifizierten
  Hetzner-Rechenzentrum (Helsinki, Finnland).
- Die jeweils aktuellen technischen und organisatorischen Maßnahmen der
  Subunternehmer ergeben sich aus deren Zertifizierungen und AV-Verträgen
  (siehe § 7).

Die Maßnahmen unterliegen dem technischen Fortschritt; der Auftragnehmer darf
alternative adäquate Maßnahmen umsetzen, sofern das Sicherheitsniveau nicht
unterschritten wird.

## § 7 Subunternehmer

Der Auftraggeber genehmigt den Einsatz der folgenden Subunternehmer:

| Subunternehmer | Leistung | Ort der Verarbeitung |
|---|---|---|
| **Hetzner Online GmbH**, Industriestr. 25, 91710 Gunzenhausen, Deutschland | Hosting des Bots, der Datenbank und des eigenen SMTP-Servers | Rechenzentrum Helsinki, Finnland (EU); AV-Vertrag geschlossen |
| **Zoho Corporation Pvt. Ltd.** (ZeptoMail, EU-Endpunkt `api.zeptomail.eu`) | Transaktionaler E-Mail-Versand für Abonnement-Kunden (sofern aktiviert) | EU (Datenresidenz EU); Auftragsverarbeitung gemäß Zoho-DPA |
| **Cloudflare, Inc.**, 101 Townsend St., San Francisco, CA 94107, USA | Netzwerk vor `stats.getemailverified.com`: Weiterleitung und Schutz der Anfragen an die Allowlist-API (per API gesendete E-Mail-Adressen und der API-Token durchlaufen dabei das Netzwerk von Cloudflare) | USA; Übermittlung auf Grundlage des EU-US Data Privacy Framework, soweit der Anbieter zertifiziert ist, andernfalls auf Grundlage von Standardvertragsklauseln |

Der Auftragnehmer erlegt jedem Subunternehmer vertraglich dieselben
Datenschutzpflichten auf, die in diesem AVV festgelegt sind, insbesondere
hinreichende Garantien für geeignete technische und organisatorische Maßnahmen.
Kommt ein Subunternehmer seinen Datenschutzpflichten nicht nach, haftet der
Auftragnehmer dem Auftraggeber für die Einhaltung der Pflichten dieses
Subunternehmers (Art. 28 Abs. 4 DSGVO).

Der Auftragnehmer informiert den Auftraggeber über beabsichtigte Änderungen
(Hinzuziehung oder Ersetzung von Subunternehmern) mindestens 30 Tage im Voraus,
z. B. durch Aktualisierung dieser Seite und Ankündigung im
[Support-Server](https://discord.com/invite/fEBSHUQXu2). Der Auftraggeber kann
der Änderung aus wichtigem datenschutzrechtlichen Grund widersprechen; im Fall
des Widerspruchs steht beiden Parteien ein Kündigungsrecht zu.

## § 8 Unterstützungspflichten des Auftragnehmers

1. Der Auftragnehmer unterstützt den Auftraggeber bei der Erfüllung von
   Anfragen betroffener Personen (Kapitel III DSGVO). Wendet sich eine
   betroffene Person unmittelbar an den Auftragnehmer, leitet dieser das
   Ersuchen unverzüglich an den Auftraggeber weiter.
2. Der Auftragnehmer unterstützt den Auftraggeber unter Berücksichtigung der
   Art der Verarbeitung und der ihm zur Verfügung stehenden Informationen bei
   der Einhaltung der Pflichten aus Art. 32 bis 36 DSGVO (Sicherheit,
   Meldung von Verletzungen, Datenschutz-Folgenabschätzung).
3. Der Auftragnehmer meldet dem Auftraggeber Verletzungen des Schutzes
   personenbezogener Daten, die den Auftrag betreffen, unverzüglich und
   stellt die für die Meldung nach Art. 33 DSGVO erforderlichen Informationen
   bereit.

## § 9 Löschung oder Rückgabe nach Auftragsende

Nach Beendigung des Auftrags löscht der Auftragnehmer nach Wahl des
Auftraggebers sämtliche im Auftrag verarbeiteten personenbezogenen Daten oder
gibt sie ihm zurück, sofern keine gesetzliche Aufbewahrungspflicht
entgegensteht:

- Beim Entfernen des Bots vom Server werden die im Auftrag gespeicherten
  Server-Daten automatisch gelöscht, sobald Discord dem Bot die Entfernung
  meldet.
- Der Auftraggeber kann die Löschung jederzeit selbst per
  `/data delete-server` auslösen.
- Verlangt der Auftraggeber vor der Löschung die Rückgabe, stellt der
  Auftragnehmer ihm die im Auftrag gespeicherten Daten
  (Verifizierungszuordnungen mit Hash und die Konfiguration des Servers) in
  einem gängigen Format bereit.
- Technische Logs werden spätestens nach 30 Tagen gelöscht.
- Nachrichten im Log-Kanal und bereits exportierte Dateien liegen beim
  Auftraggeber bzw. bei Discord; über sie verfügt der Auftraggeber selbst.

Ausgenommen sind die Daten, die der Auftragnehmer in eigener Verantwortung
verarbeitet (§ 2 letzter Absatz): die pseudonymisierten Nutzungsereignisse, die
Kauf- und Einlösedaten sowie die Zähler und Guthaben je Server, die keine
Angaben zu einzelnen Mitgliedern enthalten.

## § 10 Nachweise und Kontrollrechte

1. Der Auftragnehmer stellt dem Auftraggeber auf Anfrage alle erforderlichen
   Informationen zum Nachweis der Einhaltung der Pflichten aus Art. 28 DSGVO
   zur Verfügung (insbesondere diese Vereinbarung, die Beschreibung der
   technischen und organisatorischen Maßnahmen sowie die Zertifizierungen und
   AV-Verträge der Subunternehmer).
2. Der Auftragnehmer ermöglicht Überprüfungen einschließlich Inspektionen, die
   der Auftraggeber oder ein von ihm beauftragter, zur Verschwiegenheit
   verpflichteter Prüfer durchführt, und trägt dazu bei (Art. 28 Abs. 3 lit. h
   DSGVO). Kontrollen erfolgen in der Regel durch schriftliche Auskünfte und
   Vorlage geeigneter Nachweise. Reicht das im Einzelfall nicht aus, ermöglicht
   der Auftragnehmer nach Ankündigung mit angemessener Frist eine Inspektion
   zu den üblichen Geschäftszeiten, vor Ort oder per Fernzugriff, ohne dass der
   Betrieb unverhältnismäßig gestört wird.

## § 11 Schlussbestimmungen

1. Es gilt das Recht der Bundesrepublik Deutschland.
2. Bei Widersprüchen zwischen diesem AVV und dem Hauptvertrag gehen die
   Regelungen dieses AVV hinsichtlich des Datenschutzes vor.
3. Sollten einzelne Bestimmungen unwirksam sein, bleibt die Wirksamkeit der
   übrigen Bestimmungen unberührt.
4. Für Änderungen dieses AVV gilt § 11 der AGB; Änderungen bei den
   Subunternehmern richten sich nach § 7. Die jeweils aktuelle Fassung steht
   auf dieser Seite mit aktualisiertem "Stand".

---

# Data Processing Agreement (English summary)

WKSolutions GbR (Siedlungsweg 24, 37124 Rosdorf, Germany — partners Jan Philip
Wahle and Lars Benedikt Kaesberg) acts as processor under Art. 28 GDPR for
Discord server operators (companies, universities, organizations) that use
EmailVerify to verify their own members and act as controllers.

**How it is concluded:** this agreement is part of the contract for using the
bot (AGB § 1). It is concluded in electronic form (Art. 28(9) GDPR) with every
server operator as soon as they use the bot on their server; no separate
declaration is needed. For a confirmation, email
[contact@wksolutions.de](mailto:contact@wksolutions.de) with your organization
name and Discord server ID; a signed PDF copy is available on request.

**Scope:** email-based verification of the controller's server members:
sending verification emails, storing verification records and, where the
controller sets them up, posting to the log channel, CSV export and
verification webhooks. The controller is responsible for the lawfulness of the
processing: its legal basis, informing its members, and the recipients it lets
data reach through log channel, export or webhook.

**Data:** Discord user IDs and guild ID; email addresses, in the permanent
verification record only as a cryptographic hash, and in plain text for
sending, together with the code until verification is finished or the code has
expired (15 minutes; expired entries are removed by the next clean-up run, every
30 minutes), in log-channel messages and their CSV export where a log channel
is set, in webhook events where a webhook is set (kept until delivered, at most
about two and a half hours), and in the bot's technical send log; Discord
usernames and role IDs and names (webhooks, export); the controller's
configuration (domains, roles, log channel, blocklist in plain text, allowlist
as hashes, webhook URL and secret, API token as a hash, IDs of the
administrators who set these up); aggregate statistics; technical logs deleted
after 30 days at the latest. Data subjects: members and applicants of the
server, people whose addresses the controller puts on an allowlist or
blocklist, and the controller's administrators.

**Processing location:** processing on your behalf happens in the EU — Hetzner
data center in Helsinki, Finland (hosting and self-hosted SMTP; DPA with Hetzner
in place) and, for subscription customers, Zoho ZeptoMail via its EU endpoint
(`api.zeptomail.eu`, EU data residency). The one exception is Cloudflare:
requests to the allowlist API at `stats.getemailverified.com` pass through the
network of Cloudflare, Inc. (USA). Discord itself is the controller's own
platform choice, not a sub-processor; log-channel messages are posted there on
the controller's instruction. Webhooks go to the URL the controller chose.

**Not covered by this DPA (WKSolutions' own responsibility):** to run, debug and
improve the bot, WKSolutions records usage events (e.g. verification started,
command used, email sent, member joined) with the server ID, name and member
count. Discord user IDs are sent only as a salted SHA-256 hash; email addresses
never. This is WKSolutions' own processing under legitimate interest (GDPR
Art. 6(1)(f)), described in the [privacy policy](datenschutz.md) (section 2.5).
It uses PostHog Inc. (San Francisco, USA) as WKSolutions' processor, with data
held in EU data centres; US processing is possible and covered by PostHog's
EU-US Data Privacy Framework certification plus the EU Standard Contractual
Clauses (module 2). Events are kept for up to seven years and are excluded from
deletion at the end of the contract; a data subject's own events are deleted on
request. Votes on bot lists, setup reminders to the person who added the bot,
and purchase and redemption records are also WKSolutions' own processing.

**Security measures (Art. 32 GDPR):** TLS/STARTTLS for all email and API
traffic, the bot database encrypted at rest (SQLCipher, AES-256), email
addresses stored only as cryptographic hashes in the permanent verification
record, SSH-key and 2FA-protected access, 30-day log retention, self-service
deletion via `/data delete-user` and `/data delete-server`, ISO 27001-certified
data center.

**Sub-processors:** Hetzner Online GmbH (Germany; data center Helsinki,
Finland), Zoho Corporation Pvt. Ltd. (ZeptoMail EU) and Cloudflare, Inc. (USA;
network in front of the allowlist API; transfer on the basis of the EU-US Data
Privacy Framework where the provider is certified, otherwise on standard
contractual clauses). WKSolutions imposes the same data protection obligations
on every sub-processor and remains liable to the controller for their
compliance (Art. 28(4) GDPR). Changes are announced at least 30 days in advance
with a right to object.

**End of contract:** at the controller's choice WKSolutions deletes the data
processed on its behalf or returns it (verification records with hashes and the
server configuration, in a common format). Removing the bot deletes the server
data automatically once Discord reports the removal; `/data delete-server` does
the same at any time. Log-channel messages and exported files stay with the
controller and Discord. WKSolutions' own records (usage events, purchase and
redemption records, per-server counters and credits) are not covered.

**Audits:** WKSolutions provides the information needed to demonstrate
compliance and allows for and contributes to audits, including inspections, by
the controller or an auditor bound to confidentiality: normally in writing and,
where that is not enough, by an inspection on reasonable notice during business
hours, on site or remotely.

The German version above is the legally binding text.
