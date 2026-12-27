---
title: Datenschutzerklärung / Privacy Policy — EmailVerify Bot
description: "Wie EmailVerify personenbezogene Daten verarbeitet: gehashte E-Mail-Adressen, Speicherdauer, Auftragsverarbeiter und Betroffenenrechte nach DSGVO."
---

# Datenschutzerklärung

**Stand:** 27. Dezember 2026

Diese Datenschutzerklärung informiert über die Verarbeitung personenbezogener
Daten bei der Nutzung des Discord-Bots **EmailVerify** sowie der zugehörigen
Premium-Funktionen.

## 1. Verantwortlicher

WKSolutions GbR
vertreten durch die Gesellschafter Jan Philip Wahle und Lars Benedikt Kaesberg
Siedlungsweg 24
37124 Rosdorf
Deutschland
E-Mail: [contact@wksolutions.de](mailto:contact@wksolutions.de)

Setzt ein Server-Betreiber (z. B. ein Unternehmen, eine Hochschule oder eine
Community) den Bot ein, um die Mitglieder seines Servers zu verifizieren, und
handelt er dabei als Verantwortlicher im Sinne der DSGVO, verarbeiten wir die
Verifizierungsdaten in seinem Auftrag (Art. 28 DSGVO). Der
[Auftragsverarbeitungsvertrag (AVV)](avv.md) ist dafür Bestandteil des Vertrags
mit jedem Server-Betreiber. In eigener Verantwortung verarbeiten wir Daten zum
Schutz vor Missbrauch, zur Nutzungsanalyse (2.5), zu Abstimmungen (2.6), zu
Einrichtungs-Erinnerungen (2.2), zu Käufen (2.3) und auf dieser Website (4.1).

Ein Datenschutzbeauftragter ist gesetzlich nicht erforderlich (§ 38 BDSG, da
weniger als 20 Personen mit der Datenverarbeitung beschäftigt sind).

## 2. Welche Daten werden verarbeitet?

### 2.1 Bei der E-Mail-Verifizierung

- **Discord-Nutzer-ID** und **Server-ID** (Discord Guild-ID), zur Zuordnung der
  Verifizierung.
- **E-Mail-Adresse**, eingegeben vom Mitglied oder, bei der manuellen
  Verifizierung, von einem Server-Administrator: An diese Adresse wird ein
  Bestätigungscode gesendet.
- **Dauerhafter Verifizierungsdatensatz:** Nach erfolgreicher Verifizierung
  speichert der Bot die Adresse **nicht im Klartext**, sondern als
  kryptografischen Hash (MD5 der kleingeschriebenen Adresse), zusammen mit
  Nutzer-ID, Server-ID und der vergebenen Rolle. Der Hash dient dazu, dieselbe
  Adresse auf einem Server wiederzuerkennen, etwa um Doppelverifizierungen zu
  verhindern. Ein Hash kann einer Adresse zugeordnet werden, die jemand bereits
  kennt oder errät; er ist keine Anonymisierung.
- **Im Klartext** wird die Adresse in folgenden Fällen verarbeitet:
    - **Versand:** Übergabe an unseren Mailserver bzw. an den Versanddienst
      (Abschnitt 4), zusammen mit dem Code und dem Namen des Servers.
    - **Laufende Verifizierung:** Bis Sie den Code eingegeben haben, speichert
      der Bot Adresse, Hash und Code. Der Code gilt 15 Minuten. Der Eintrag
      wird bei erfolgreicher Verifizierung gelöscht, sonst nach Ablauf des
      Codes, spätestens beim nächsten Aufräumlauf (alle 30 Minuten).
    - **Log-Kanal des Servers (falls eingerichtet):** Hat der Server-Betreiber
      einen Log-Kanal eingerichtet, schreibt der Bot bei jeder Verifizierung
      eine Nachricht mit Ihrer Discord-Erwähnung und der E-Mail-Adresse in
      diesen Discord-Kanal, auch bei einer manuellen Verifizierung und wenn
      eine Adresse als bereits verwendet abgelehnt wird (dann zusätzlich mit
      der Erwähnung der Mitglieder, die die Adresse bereits verwenden). Die
      Nachricht liegt bei Discord und ist für alle sichtbar, denen der
      Server-Betreiber Zugriff auf den Kanal gibt; über ihre Löschung
      entscheidet der Server-Betreiber. Der Bot weist im Eingabedialog darauf
      hin, wenn ein Log-Kanal eingerichtet ist.
    - **CSV-Export (Pro-Abonnement oder CSV-Freischaltung):**
      Server-Administratoren können die Log-Nachrichten des Bots als CSV-Datei
      exportieren (Zeitpunkt, Nutzer-ID, Nutzername, E-Mail-Adresse, Art der
      Verifizierung, ggf. verifizierender Administrator, Rollen).
    - **Verifizierungs-Webhooks (Pro):** siehe Abschnitt 2.3.
    - **Technisches Versandprotokoll:** siehe Abschnitt 2.4.
- **Schutz vor Missbrauch:** Zeitpunkt der letzten Code-Anforderung und die
  daraus folgende Wartezeit je Nutzer und Server; Löschung etwa eine Stunde
  nach Ablauf der Wartezeit.
- **Server-Statistiken:** Zahl der versendeten E-Mails und der Verifizierungen
  je Server und Monat (aggregiert, nicht nutzerbezogen).

### 2.2 Bei der Server-Konfiguration

Server-Administratoren konfigurieren den Bot u. a. mit folgenden Angaben (siehe
[Befehle](../commands.md)): Verifizierungs-Domains, Rollen-IDs, Sprache,
Log-Channel-ID, optional eine Sperrliste von Adressen oder Mustern (im Klartext
gespeichert) und optional eine Allowlist von E-Mail-Adressen (gehasht
gespeichert). Adressen auf einer Allowlist oder Sperrliste erhalten wir nicht
von der betroffenen Person, sondern vom Server-Betreiber (CSV-Upload, Befehl
oder API); von Allowlist-Adressen speichern wir nur den Hash.

Von Administratoren speichern wir die **Discord-Nutzer-ID**, wenn sie einen
API-Token oder einen Webhook anlegen oder Fehlerbenachrichtigungen per
Direktnachricht aktivieren.

Wird der Bot einem Server hinzugefügt, speichern wir die **Discord-Nutzer-ID der
Person, die ihn hinzugefügt hat** (sofern Discord sie uns mitteilt), um ihr bis
zu zwei Erinnerungen per Direktnachricht zu senden, falls die Einrichtung
nicht abgeschlossen wird. Die Angabe wird gelöscht, sobald sich auf dem Server
jemand verifiziert, nach der letzten Erinnerung oder wenn der Bot den Server
verlässt.

### 2.3 Bei der Nutzung von Premium-Funktionen

- **Server-ID**, gekaufte Guthaben (Anzahl), Status der CSV-Freischaltung,
  Discord-Entitlement-IDs.
- **Käufe:** Bei einem Kauf erhalten wir von Discord die **Discord-Nutzer-ID
  der kaufenden Person**, das Produkt, die Entitlement-ID, Beginn und Ende
  sowie ggf. den Server. Beim Einlösen eines Guthaben-Pakets oder der
  CSV-Freischaltung speichern wir diese Angaben mit dem Zeitpunkt.
  Kaufereignisse erscheinen außerdem im technischen Protokoll (2.4) und,
  soweit eingerichtet, als Benachrichtigung in einem internen Discord-Kanal des
  Anbieters. Zahlungsdaten erhalten wir nicht; die Zahlung wickelt Discord ab.
- Aggregierte Statistiken (Mails gesendet pro Monat / gesamt) je Server.
- **Verifizierungs-Webhooks (Pro):** Richten Server-Administratoren mit
  `/webhook set` einen Webhook ein, senden wir bei jeder Verifizierung auf diesem
  Server die E-Mail-Adresse, die Discord-Nutzer-ID, den Nutzernamen, die
  vergebenen Rollen und die Server-ID an die von ihnen gewählte URL. Über dieses
  Ziel entscheidet der Server-Betreiber. Bis zur Zustellung, höchstens etwa
  zweieinhalb Stunden, bewahren wir das Ereignis auf; danach wird es gelöscht.

### 2.4 Server-Logs (technisch)

Beim technischen Betrieb fallen Server- und Mail-Server-Logs an (z. B. SMTP-
Verbindung, IP-Adresse des Mail-Servers, Zeitpunkte). Der Bot protokolliert zu
jedem Versand die **Empfängeradresse**, den genutzten Versandweg und die
Antwort des Mailservers, bei Fehlern auch die Fehlermeldung; Kaufereignisse
protokolliert er mit Discord-Nutzer-ID und Server-ID. Diese Logs werden zur
Fehleranalyse verwendet und nach maximal 30 Tagen gelöscht.

### 2.5 Nutzungsanalyse des Bots (PostHog)

Um den Bot zu betreiben und zu verbessern, erfassen wir Nutzungsereignisse mit
**PostHog** (EU-Cloud). Dazu gehören z. B. „Verifizierung gestartet", „Code
eingegeben", „Befehl verwendet", „E-Mail versendet", Käufe, Verlängerungen und
das Ende von Premium-Leistungen sowie der **Beitritt eines neuen Mitglieds** zu
einem Server, auf dem der Bot läuft. Discord-Nutzer-IDs werden dabei **nicht im
Klartext** übertragen, sondern als gesalzener SHA-256-Hash (Pseudonym); unter
diesem Pseudonym werden die Ereignisse eines Nutzers bei PostHog
zusammengeführt. **E-Mail-Adressen werden nie übertragen.** Erfasst werden
außerdem Server-ID, Servername und Mitgliederzahl sowie technische Angaben zum
Ereignis (z. B. Befehlsname, Fehlergrund, bei Käufen Produkt und Listenpreis).

### 2.6 Abstimmungen auf Bot-Listen (top.gg, discordbotlist.com)

Stimmen Sie auf top.gg oder discordbotlist.com für EmailVerify ab, übermittelt
uns die jeweilige Plattform Ihre **Discord-Nutzer-ID** (und ggf. Ihren
Nutzernamen). Wir speichern Nutzer-ID, Zeitpunkt, Plattform und den Server, dem
die Stimme gutgeschrieben wird, um die Bonus-E-Mails zu vergeben und doppelte
Zählungen zu verhindern. Mit `/vote` legen Sie fest, welcher Server Ihre
Stimmen erhält; auch diese Zuordnung wird gespeichert. Anschließend senden wir
Ihnen eine Bestätigung per Direktnachricht. Für die Abstimmung selbst gelten
die Datenschutzbestimmungen der jeweiligen Plattform, die insoweit eigenständig
verantwortlich ist.

## 3. Rechtsgrundlagen (Art. 6 DSGVO)

- **Verifizierung im Auftrag des Server-Betreibers:** Für die Verifizierung auf
  einem Server ist dessen Betreiber Verantwortlicher. Er bestimmt die
  Rechtsgrundlage; wir verarbeiten die Daten nach seiner Weisung (Art. 28
  DSGVO). Handelt ein Server-Betreiber nicht als Verantwortlicher im Sinne der
  DSGVO, führen wir die Verifizierung in eigener Verantwortung auf Grundlage
  von **Art. 6 Abs. 1 lit. b DSGVO** durch: Sie fordern die Verifizierung
  selbst an.
- **Art. 6 Abs. 1 lit. b DSGVO** (Vertragserfüllung): Bereitstellung gekaufter
  Premium-Funktionen.
- **Art. 6 Abs. 1 lit. f DSGVO** (berechtigtes Interesse): Schutz vor Missbrauch
  und Mehrfach-Verifizierungen, Sicherstellung des stabilen Bot-Betriebs,
  technische Logs, Einrichtungs-Erinnerungen, die Vergabe von Abstimmungs-Boni,
  die pseudonyme Nutzungsanalyse des Bots sowie die Auslieferung dieser
  Website.
- **Art. 6 Abs. 1 lit. a DSGVO i. V. m. § 25 Abs. 1 TDDDG** (Einwilligung): die
  Reichweitenmessung dieser Website (Abschnitt 4.1), nur wenn Sie im
  Einwilligungsbanner zustimmen.

**Müssen Sie Daten angeben?** Die Eingabe einer E-Mail-Adresse ist freiwillig
und weder gesetzlich noch vertraglich vorgeschrieben. Ohne sie kann der Bot Sie
nicht per E-Mail verifizieren; ob und wie Sie den jeweiligen Server dann nutzen
können, entscheidet dessen Betreiber.

**Keine automatisierte Entscheidung.** Eine automatisierte Entscheidungsfindung
einschließlich Profiling im Sinne des Art. 22 DSGVO findet nicht statt. Der Bot
vergibt Rollen automatisch nach den Regeln, die der Server-Betreiber festgelegt
hat (zugelassene Domains und Adressen); über Ihren Zugang zum Server
entscheidet der Server-Betreiber.

## 4. Empfänger / Auftragsverarbeiter

Empfänger Ihrer Daten sind neben uns:

| Empfänger | Zweck | Sitz / Drittlandtransfer |
|---|---|---|
| **Server-Betreiber und seine Administratoren** | Erhalten Ihre E-Mail-Adresse im Klartext zusammen mit Ihrer Discord-Nutzer-ID, wenn der Server-Betreiber einen Log-Kanal, den CSV-Export oder einen Webhook nutzt (Abschnitte 2.1 und 2.3); der Webhook geht an die vom Server-Betreiber bestimmte Stelle | Eigener Verantwortlicher; Sitz je nach Server-Betreiber |
| **Discord, Inc.** | Bereitstellung der Bot-Plattform; Discord verarbeitet alle Befehle, Server-IDs, Direktnachrichten und die Nachrichten im Log-Kanal | USA (Drittland; SCCs / Data Privacy Framework) |
| **Hetzner Online GmbH** | Hosting des Bots und des eigenen SMTP-Servers (mail.larskaesberg.de) für den Versand der Verifizierungs-E-Mails (kostenlose Stufe und Bonus-Guthaben) | Rechenzentrum Helsinki, Finnland (EU); AV-Vertrag geschlossen |
| **Zoho Corporation Pvt. Ltd. (ZeptoMail, EU-Endpunkt)** | Versand der Verifizierungs-E-Mails für Abonnement-Kunden (sofern aktiviert); EU-Endpunkt `api.zeptomail.eu` | EU (Datenresidenz EU; Auftragsverarbeitung) |
| **PostHog Inc.** (2261 Market St. #4008, San Francisco, CA 94114, USA), EU-Cloud | Pseudonyme Nutzungsanalyse des Bots (Abschnitt 2.5) und, nach Einwilligung, Reichweitenmessung dieser Website (Abschnitt 4.1); Endpunkt `eu.i.posthog.com` | Datenhaltung in Rechenzentren in der EU; Verarbeitung durch PostHog und seine Unterauftragsverarbeiter auch in den USA möglich. PostHog ist nach dem EU-US Data Privacy Framework zertifiziert; zusätzlich gelten die EU-Standardvertragsklauseln (Modul 2). AV-Vertrag nach Art. 28 DSGVO geschlossen |
| **Cloudflare, Inc.** (101 Townsend St., San Francisco, CA 94107, USA) | Auslieferung dieser Website und Weiterleitung der Anfragen an `stats.getemailverified.com` (z. B. die Statistik-Zahlen und die Allowlist-API); Cloudflare verarbeitet dabei die IP-Adresse und den Inhalt der Anfragen | USA; Übermittlung auf Grundlage des EU-US Data Privacy Framework, soweit der Anbieter zertifiziert ist, andernfalls auf Grundlage von Standardvertragsklauseln |

Discord ist kein klassischer Auftragsverarbeiter im Sinne der DSGVO, sondern
eine Plattform, ohne die der Bot nicht funktionieren kann; die Datenverarbeitung
durch Discord folgt der [Discord-Datenschutzerklärung](https://discord.com/privacy).

### 4.1 Diese Website

Diese Website (`getemailverified.com`) wird über **GitHub Pages**
(GitHub, Inc., USA) bereitgestellt und über das Netzwerk von **Cloudflare**
(Cloudflare, Inc., USA) ausgeliefert. Beim Abruf verarbeiten beide technisch
notwendige Verbindungsdaten einschließlich Ihrer IP-Adresse; Einzelheiten in der
[GitHub-Datenschutzerklärung](https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement)
und der [Cloudflare-Datenschutzerklärung](https://www.cloudflare.com/privacypolicy/).
Die Website setzt **keine Cookies**.

**Reichweitenmessung (PostHog, nur mit Einwilligung).** Beim ersten Besuch
fragt ein Banner, ob Sie der Reichweitenmessung zustimmen. **Erst wenn Sie
„Allow analytics" wählen**, wird PostHog (EU-Cloud) geladen. Erfasst werden
dann Seitenaufrufe, die verweisende Seite, UTM-Parameter aus der Adresszeile
sowie Klicks auf die Links zum Hinzufügen des Bots, zum Discord-Store und zum
Support-Server, damit wir verstehen, welche Seiten und Verweise zur Installation
des Bots führen. Auch dann werden **keine Cookies gesetzt**, und für die Analyse
wird nichts auf Ihrem Endgerät gespeichert: Die Zuordnung eines Besuchs besteht
nur im Arbeitsspeicher der geöffneten Seite und endet mit dem Neuladen. Es
werden keine Nutzerprofile gebildet, keine Sitzungen aufgezeichnet und keine
Klicks außer den genannten erfasst; IP-Adressen werden von PostHog nicht
gespeichert. Ist in Ihrem Browser „Do Not Track" aktiviert, findet keine
Erfassung statt.

Rechtsgrundlage ist Ihre Einwilligung (Art. 6 Abs. 1 lit. a DSGVO i. V. m.
§ 25 Abs. 1 TDDDG). Sie können sie jederzeit mit Wirkung für die Zukunft
widerrufen, indem Sie unten auf jeder Seite **„Privacy settings"** öffnen und
„Decline" wählen. Ihre Auswahl selbst speichern wir im lokalen Speicher Ihres
Browsers (`ev-analytics-consent`), damit das Banner nicht bei jedem Seitenaufruf
erscheint; das ist für die Beachtung Ihrer Entscheidung unbedingt erforderlich
(§ 25 Abs. 2 Nr. 2 TDDDG). Lehnen Sie ab, wird PostHog nicht geladen.

Die auf der Startseite und den Statistikseiten angezeigten Zahlen werden von
`stats.getemailverified.com` (eigener Server, Hetzner-Rechenzentrum
Helsinki, Finnland/EU) geladen; die Anfrage läuft über Cloudflare
(Abschnitt 4). Es werden
dabei nur aggregierte Zählwerte übertragen, keine personenbezogenen Daten.

**Erklärvideo.** Das Video auf der Startseite und der Quick-Start-Seite liegt
**auf diesem Server** und wird erst geladen, wenn Sie auf den Play-Button
klicken. Es wird dafür keine Verbindung zu YouTube oder einem anderen
Videodienst aufgebaut, und es werden keine Cookies gesetzt.

## 5. Speicherdauer

- **Verifizierungsdatensätze** (Hash der E-Mail-Adresse, Nutzer-ID, Server-ID,
  Rolle): bis zur Löschung durch den Nutzer (`/data delete-user`) oder durch
  den Server-Admin (`/data delete-server`), sonst bis der Bot vom Server
  entfernt wird (automatische Löschung, sobald Discord dem Bot die Entfernung
  meldet).
- **Laufende Verifizierungen** (Adresse im Klartext, Hash, Code): bis zur
  Eingabe des Codes, sonst bis zu dessen Ablauf nach 15 Minuten; abgelaufene
  Einträge werden spätestens beim nächsten Aufräumlauf (alle 30 Minuten)
  gelöscht.
- **Nachrichten im Log-Kanal** eines Servers: Sie liegen bei Discord im Server
  des Betreibers. Der Bot löscht sie nicht; über ihre Löschung entscheidet der
  Server-Betreiber.
- **Webhook-Ereignisse:** bis zur Zustellung, höchstens etwa zweieinhalb
  Stunden.
- **Wartezeiten zum Schutz vor Missbrauch:** etwa eine Stunde nach Ablauf der
  Wartezeit.
- **Server-Konfiguration** (einschließlich Sperrliste, Allowlist-Hashes,
  API-Token-Hash, Webhook und der Nutzer-IDs der Administratoren nach
  Abschnitt 2.2): bis zur Löschung durch den Server-Admin oder Entfernen des
  Bots.
- **Zähler, Guthaben und Freischaltungen je Server:** Monatszähler werden
  monatsweise zurückgesetzt. Gesamtzähler, gekaufte Guthaben und der Status der
  CSV-Freischaltung bleiben auch nach `/data delete-server` und nach dem
  Entfernen des Bots gespeichert, damit Kontingent und Käufe erhalten bleiben,
  wenn der Bot wieder hinzugefügt wird. Sie enthalten keine Angaben zu
  einzelnen Mitgliedern.
- **Einlösungen von Käufen** (Entitlement-ID, Discord-Nutzer-ID der kaufenden
  Person, Server-ID, Produkt, Zeitpunkte): Sie belegen, welcher Kauf welchem
  Server gutgeschrieben wurde, und werden weder automatisch noch durch
  `/data delete-user` oder `/data delete-server` gelöscht. Ihre Löschung können
  Sie nach Abschnitt 6 verlangen.
- **Technische Logs**: maximal 30 Tage.
- **Abstimmungen**: bis zur Löschung Ihrer Daten über `/data delete-user` (die
  Einträge werden dann gelöscht); Einträge zu einem Server werden gelöscht,
  wenn der Bot den Server verlässt oder dessen Daten gelöscht werden.
- **Einrichtungs-Erinnerungen**: die ID der hinzufügenden Person höchstens bis
  zur letzten Erinnerung (wenige Tage), siehe Abschnitt 2.2.
- **PostHog-Ereignisse** (Bot und Website): bis zu sieben Jahre (Aufbewahrungsfrist
  unseres PostHog-Tarifs), sofern sie nicht vorher gelöscht werden.
  `/data delete-user` und `/data delete-server` löschen sie nicht; auf Anfrage
  löschen wir die Ereignisse zu Ihrer Person.

## 6. Ihre Rechte

Sie haben das Recht auf

- Auskunft (Art. 15 DSGVO) über die Sie betreffenden Daten,
- Berichtigung (Art. 16 DSGVO) unrichtiger Daten,
- Löschung (Art. 17 DSGVO) — siehe Abschnitt 7,
- Einschränkung der Verarbeitung (Art. 18 DSGVO),
- Datenübertragbarkeit (Art. 20 DSGVO),
- Widerruf einer erteilten Einwilligung (Art. 7 Abs. 3 DSGVO) mit Wirkung für
  die Zukunft. Die Einwilligung in die Reichweitenmessung dieser Website
  widerrufen Sie über **„Privacy settings"** unten auf jeder Seite
  (Abschnitt 4.1).

**Widerspruchsrecht (Art. 21 DSGVO).** Soweit wir Ihre Daten auf Grundlage
berechtigter Interessen (Art. 6 Abs. 1 lit. f DSGVO) verarbeiten, können Sie
der Verarbeitung jederzeit aus Gründen widersprechen, die sich aus Ihrer
besonderen Situation ergeben. Wir verarbeiten die Daten dann nicht mehr, es sei
denn, es liegen zwingende schutzwürdige Gründe vor oder die Verarbeitung dient
der Geltendmachung, Ausübung oder Verteidigung von Rechtsansprüchen.

Zur Wahrnehmung dieser Rechte genügt eine formlose E-Mail an
<contact@wksolutions.de>. Betrifft Ihr Anliegen die Verifizierung auf einem
bestimmten Server, können Sie sich auch an dessen Betreiber wenden; Anfragen,
die uns dazu erreichen, leiten wir an ihn weiter und unterstützen ihn.

## 7. Löschung

- Eigene Daten: `/data delete-user` direkt im Bot. Der Befehl löscht Ihre
  Verifizierungsdatensätze auf allen Servern (und entfernt dort Ihre
  Verifizierungsrollen), Ihre Abstimmungen und deren Server-Zuordnung, laufende
  Verifizierungen, Wartezeiten und noch nicht zugestellte Webhook-Ereignisse.
- Nicht erfasst sind Nachrichten im Log-Kanal eines Servers (zuständig ist der
  Server-Betreiber), Einlösungen eigener Käufe und PostHog-Ereignisse; dafür
  genügt eine E-Mail an uns.
- Server-Daten: `/data delete-server` durch den Server-Admin oder Entfernen
  des Bots vom Server (automatische Löschung). Was dabei erhalten bleibt, steht
  in Abschnitt 5.

## 8. Beschwerderecht

Sie können sich jederzeit bei einer Datenschutzaufsichtsbehörde beschweren,
insbesondere bei der für uns zuständigen Behörde, der Landesbeauftragten für
den Datenschutz Niedersachsen, Prinzenstraße 5, 30159 Hannover,
<poststelle@lfd.niedersachsen.de>, oder bei der Aufsichtsbehörde Ihres
Wohnsitzlandes. Eine Übersicht finden Sie unter
<https://www.bfdi.bund.de/DE/Service/Anschriften/Laender/Laender-node.html>.

## 9. Sicherheit

Die Übertragung der Verifizierungs-E-Mails erfolgt verschlüsselt (TLS/STARTTLS).
Im dauerhaften Verifizierungsdatensatz der Bot-Datenbank steht die
E-Mail-Adresse nur als kryptografischer Hash; im Klartext wird sie nur in den
in Abschnitt 2.1 genannten Fällen verarbeitet. Die Bot-Datenbank selbst wird
verschlüsselt gespeichert (SQLCipher, AES-256).

## 10. Minderjährige

Der Bot kann nur innerhalb von Discord genutzt werden und richtet sich an
Personen, die das von Discord festgelegte Mindestalter erreicht haben (siehe
[Nutzungsbedingungen](terms.md)). Altersangaben erheben wir nicht.

## 11. Änderungen dieser Datenschutzerklärung

Diese Datenschutzerklärung wird bei wesentlichen Änderungen aktualisiert.
Maßgeblich ist jeweils die unter „Stand" genannte Fassung.

---

# Privacy Policy (English summary)

**Last updated:** 27 December 2026. The German text above is the authoritative
version.

EmailVerify processes personal data only as needed to deliver its verification
service.

**Controller:** WKSolutions GbR (partners: Jan Philip Wahle, Lars Benedikt
Kaesberg), Siedlungsweg 24, 37124 Rosdorf, Germany —
[contact@wksolutions.de](mailto:contact@wksolutions.de).

Where a server operator (e.g. a company, university or community) uses the bot
to verify its own members and acts as a controller under the GDPR, WKSolutions
processes the verification data on its behalf (Art. 28 GDPR); the
[Data Processing Agreement (DPA)](avv.md) is part of the contract with every
server operator. WKSolutions is itself responsible for anti-abuse measures, bot
usage analytics, votes, setup reminders, purchases and this website.

**Verification data:**

- Discord user ID and server ID.
- **Permanent verification record:** after a successful verification the email
  address is stored **not in plain text** but as a cryptographic hash (MD5 of
  the lowercased address), with the user ID, server ID and role. A hash can be
  matched against an address someone already knows or guesses; it is not
  anonymisation.
- **In plain text** the address is processed: to send the code (passed to our
  mail server or delivery service with the code and the server's name); in the
  pending verification, with hash and code, until you enter the code or it
  expires after 15 minutes (expired entries are removed by the next clean-up
  run, every 30 minutes); in the **server's log channel, if its operator set one
  up**: the bot posts a message with your Discord mention and the address for
  every verification, including manual ones and refused duplicates (then also
  mentioning the members who already use the address). That message is held by
  Discord, visible to everyone the operator gives access to the channel, and
  only the operator decides on deleting it; the bot tells you in the input
  dialog when a log channel is set. Administrators with the Pro plan or the CSV
  unlock can **export** these log messages as CSV (time, user ID, username,
  email address, type, verifying admin, roles).
- **Anti-abuse:** time of your last code request and the resulting waiting
  time, deleted about one hour after it has run out.
- **Server statistics:** emails sent and verifications per server and month
  (aggregate).

**Server configuration:** domains, role IDs, language, log channel, an optional
blocklist of addresses or patterns (stored in plain text) and an optional
allowlist (stored as hashes). We receive allowlist and blocklist addresses from
the server operator (CSV upload, command or API), not from the person concerned.
We store the Discord user ID of administrators who create an API token or a
webhook or switch on error notifications by direct message.

- **Setup reminders:** when the bot is added, we store the Discord ID of the person
  who added it (when Discord provides it), to send up to two reminder DMs if setup
  isn't finished. It is deleted once someone verifies, after the last reminder, or
  when the bot leaves.
- **Purchases:** Discord sends us the buyer's Discord user ID, the product, the
  entitlement ID, start and end and, where applicable, the server. When a credit
  pack or the CSV unlock is redeemed we store these with the time. Purchase events
  also appear in the technical log and, where set up, as a notification in an
  internal Discord channel of the provider. We receive no payment data.
- **Technical logs:** server and mail-server logs. For every send the bot logs
  the **recipient address**, the delivery route and the mail server's response,
  and for errors the error message; purchase events are logged with Discord user
  ID and server ID. Logs are deleted after 30 days at the latest.
- **Bot usage analytics:** usage events go to PostHog (EU cloud): for example
  verification started, code entered, command used, email sent, purchases,
  renewals and the end of premium features, and **a new member joining** a server
  the bot runs on. Discord user IDs are replaced by a salted SHA-256 pseudonym,
  under which PostHog groups a user's events. Email addresses are never sent. Also
  recorded: server ID, server name and member count, and technical details of the
  event (such as command name, failure reason, product and list price).
- **Votes:** when you vote on top.gg or discordbotlist.com, the list sends us your
  Discord user ID. We store it with the time, the list and the server credited, to
  grant the bonus and prevent double counting, and DM you a confirmation. `/vote`
  stores which server your votes go to. `/data delete-user` deletes these records.
- **Verification webhooks (Pro):** if a server's admins set a webhook with
  `/webhook set`, each verification on that server sends the email address, Discord
  user ID, username, roles given and server ID to the URL they chose. The server's
  operator decides where it goes. We keep the event until it is delivered, at most
  about two and a half hours, then delete it.

**Legal bases:** for verification on a server, its operator is the controller
and determines the legal basis; we process on its instructions (Art. 28 GDPR).
Where an operator does not act as a controller under the GDPR, we carry out the
verification on the basis of GDPR Art. 6(1)(b), because you request it
yourself. Otherwise: Art. 6(1)(b) (providing purchased premium features),
6(1)(f) (legitimate interest: anti-abuse, stability, technical logs, setup
reminders, vote bonuses, pseudonymous bot usage analytics and delivering this
website), 6(1)(a) with § 25(1) TDDDG (consent: the website analytics).

**Do you have to provide data?** Entering an email address is voluntary and not
required by law or contract. Without it the bot cannot verify you by email;
whether and how you can then use the server is decided by its operator.

**No automated decision-making** including profiling within the meaning of
Art. 22 GDPR takes place. The bot assigns roles automatically by the rules the
server operator set; the operator decides on your access to the server.

**Recipients:**

- The **server operator and its administrators** (own controller): they receive
  your email address in plain text with your Discord user ID when the operator
  uses a log channel, the CSV export or a webhook.
- Discord, Inc. (US; SCC/DPF) — platform; processes all commands, server IDs,
  direct messages and the log-channel messages.
- Hetzner Online GmbH (data center Helsinki, Finland/EU; DPA in place) —
  hosting of the bot and the self-hosted SMTP server `mail.larskaesberg.de`
  used for email delivery for free tier and bonus credits.
- Zoho ZeptoMail EU endpoint `api.zeptomail.eu` (EU) — email delivery for
  subscription customers (if enabled).
- PostHog Inc. (San Francisco, USA; EU cloud, `eu.i.posthog.com`) — pseudonymous
  bot usage analytics and, with consent, website analytics. Data is held in EU
  data centres; PostHog and its sub-processors may also process it in the US.
  PostHog is certified under the EU-US Data Privacy Framework, and the EU Standard
  Contractual Clauses (module 2) apply in addition. A DPA under GDPR Art. 28 is in
  place. Events are kept for up to seven years.
- Cloudflare, Inc. (101 Townsend St., San Francisco, CA 94107, USA) — delivers
  this website and relays requests to `stats.getemailverified.com` (such as the
  statistics figures and the allowlist API), processing the IP address and the
  content of the requests. Transfer on the basis of the EU-US Data Privacy
  Framework where the provider is certified, otherwise on standard contractual
  clauses.
- GitHub, Inc. (US) — hosting of this website via GitHub Pages. No cookies.

**Website analytics (only with consent):** a banner asks on your first visit, and
PostHog is loaded **only if you choose "Allow analytics"**. It then records page
views, the referring page, UTM tags and clicks on the add-to-Discord, store and
support links. It sets no cookies and stores nothing on your device for analytics:
a visit is recognised only in the open page's memory and ends on reload. No
profiles, no session recording, no IP addresses stored; with "Do Not Track"
enabled nothing is recorded. Legal basis: your consent (GDPR Art. 6(1)(a) with
§ 25(1) TDDDG). Withdraw it any time via **"Privacy settings"** at the bottom of
every page. Your choice itself is kept in your browser's local storage
(`ev-analytics-consent`) so the banner doesn't reappear on every page, which is
strictly necessary to honour it (§ 25(2) no. 2 TDDDG).

**Video:** the explainer video on the home and quick-start pages is served from
this site and loads only when you click play. No request goes to YouTube or any
other video service, and no cookie is set.

**Retention:**

- Verification records: until you delete them (`/data delete-user`) or the
  server admin does (`/data delete-server`), otherwise until the bot is removed
  from the server (deleted automatically once Discord reports the removal).
- Pending verifications: until the code is entered or has expired (15 minutes,
  plus the clean-up run every 30 minutes). Webhook events: until delivered, at
  most about two and a half hours. Anti-abuse waiting times: about one hour.
- Log-channel messages: held by Discord in the operator's server; the bot does
  not delete them, the operator decides.
- Server configuration: until the admin deletes it or the bot is removed.
- Per-server counters, purchased credits and the CSV unlock status stay stored
  after `/data delete-server` and after the bot is removed, so that quota and
  purchases survive when the bot is added again. They contain nothing about
  individual members.
- Redemptions of purchases (entitlement ID, buyer's Discord user ID, server ID,
  product, times) record which purchase was credited to which server. They are
  not deleted automatically or by the `/data` commands; you can ask us to
  delete them.
- Technical logs: 30 days at most. Votes: until you run `/data delete-user`, or
  until the bot leaves the server they were credited to. PostHog events: up to
  seven years; the `/data` commands do not delete them, we delete yours on
  request.

**Deleting your data:** `/data delete-user` deletes your verification records
on every server (and removes your verified roles there), your votes and their
server assignment, pending verifications, waiting times and undelivered webhook
events. It does not cover log-channel messages (ask the server operator),
redemptions of your own purchases or PostHog events; email us for those.

**Your rights:** access, rectification, erasure, restriction, portability and
withdrawal of consent (GDPR Arts. 15–18, 20, 7(3)); withdraw the website
analytics consent via "Privacy settings" at the bottom of every page.

**Right to object (Art. 21 GDPR).** Where we process your data on the basis of
legitimate interests (Art. 6(1)(f) GDPR), you may object at any time on grounds
relating to your particular situation. We then stop, unless there are compelling
legitimate grounds or the processing serves to establish, exercise or defend
legal claims.

Email [contact@wksolutions.de](mailto:contact@wksolutions.de) to exercise your
rights. For verification on a particular server you can also contact its
operator; we forward such requests and assist. You may also lodge a complaint
with a supervisory authority, in particular the one responsible for us: Die
Landesbeauftragte für den Datenschutz Niedersachsen, Prinzenstraße 5, 30159
Hannover, Germany, poststelle@lfd.niedersachsen.de.

**Security:** verification emails are transmitted encrypted (TLS/STARTTLS). In
the permanent verification record the address is stored only as a hash. The bot
database is encrypted at rest (SQLCipher, AES-256).

**Minors:** the bot can only be used inside Discord and is aimed at people who
have reached the minimum age Discord sets (see the [terms](terms.md)). We do not
collect ages.
