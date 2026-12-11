import type { HelpContent } from './types';

export const helpDe: HelpContent = {
  articles: {
    gamemode: {
      title: 'Survival in Creative umstellen (und umgekehrt)',
      summary:
        'In Minecraft gilt die Einstellung „gamemode“ in den Server-Einstellungen standardmäßig nur für neu beitretende Spieler. Bereits bekannte Spieler behalten ihren gespeicherten Modus.',
      bullets: [
        'Sofort im laufenden Spiel (ohne Neustart): Im Tab „Konsole & Status“ den Befehl „gamemode creative <Spielername>“ (oder „gamemode creative @a“ für alle aktiven Spieler) eingeben.',
        'Dauerhaft für alle beim Beitreten: In „Server-Einstellungen“ sowohl „gamemode“ auf „creative“ stellen ALS AUCH „force-gamemode“ aktivieren, speichern und Server neu starten.',
        'Im Minecraft-Chat selbst wechseln: Trag dich im Tab „Spieler & Listen → Operatoren (ops)“ ein, dann funktioniert im Spiel „/gamemode creative“ oder „/gamemode survival“.',
      ],
    },
    'whitelist-ops': {
      title: 'Whitelist, Operatoren (OP) & Bans verwalten',
      summary:
        'Standardmäßig ist die Whitelist bei neuen RedBerry-Instanzen deaktiviert, damit Freunde im Heimnetz sofort beitreten können.',
      bullets: [
        'Whitelist direkt ein-/ausschalten: Im Tab „Spieler & Listen → Whitelist“ gibt es oben den direkten Haken „Whitelist aktivieren“. Bei laufendem Server wirkt er sofort ohne Neustart.',
        'Operatoren (OP): Stufe 4 gibt volle Admin-Rechte (alle Befehle inklusive /stop und /op). Stufe 2 reicht für /gamemode, /tp und /give.',
        'Gebannte Spieler & IPs: Einträge werden in banned-players.json bzw. banned-ips.json gespeichert. Im laufenden Betrieb kannst du auch „ban <Spieler>“ oder „pardon <Spieler>“ in der Konsole nutzen.',
      ],
    },
    'seed-reset': {
      title: 'Welt-Seed ändern oder Welt sauber neu generieren',
      summary:
        'Der Seed (level-seed) wird von Minecraft nur beim allerersten Erzeugen eines neuen Weltordners verwendet.',
      bullets: [
        'Wenn du deinen Seed nachträglich änderst oder eine abgebrochene Welt zurücksetzen willst: Trage in „Server-Einstellungen“ deinen gewünschten „level-seed“ ein und ändere „level-name“ z. B. von „world“ auf „world2“.',
        'Speichere die Einstellungen und starte den Server neu — Minecraft generiert dann sofort eine frische Welt im neuen Ordner.',
        'Deine alte Welt bleibt dabei im vorherigen Ordner erhalten, sodass du jederzeit wieder zurückwechseln kannst.',
      ],
    },
    'engines-bedrock': {
      title: 'Welche Server-Engine passt zum Raspberry Pi? (inkl. Bedrock / GeyserMC)',
      summary:
        'Auf einem Raspberry Pi zählen sparsamer RAM-Verbrauch und hohe Single-Core-Effizienz — dafür sind Paper, Purpur, Leaf und Fabric ideal.',
      bullets: [
        'PaperMC, Purpur & Leaf: Die beste Wahl für fast alle Raspberry-Pi-Server. Sparsam mit RAM und CPU, 100 % kompatibel mit normalen Vanilla-Clients und unterstützen Plugins.',
        'Fabric: Ideal, wenn du gezielt leichte Server-Performance-Mods (wie Lithium oder FerriteCore) nutzen möchtest. Große Forge/NeoForge-Modpacks sprengen dagegen meist den RAM eines Raspberry Pi.',
        'Bedrock-Spieler (Konsole, Handy, Tablet): Nutze einen Paper- oder Purpur-Server und installiere das Plugin GeyserMC (plus Floodgate) — damit können Bedrock- und Java-Spieler gemeinsam auf deinem Pi spielen.',
        'Warum kein Folia im Pi-Standard? Folia entfaltet seinen Vorteil erst auf großen Servern mit 16 oder mehr CPU-Kernen und hat viele Plugin-Einschränkungen.',
      ],
    },
    performance: {
      title: 'Performance & CPU-Last auf dem Raspberry Pi optimieren',
      summary:
        'Hohe CPU-Last beim Erkunden neuer Gebiete ist auf dem Raspberry Pi normal — mit wenigen Einstellungen läuft der Server deutlich flüssiger und kühler.',
      bullets: [
        'PaperMC statt Vanilla nutzen: PaperMC ist zu 100 % mit normalen Minecraft-Clients kompatibel, verbraucht auf dem Raspberry Pi aber oft 2–3× weniger CPU-Leistung.',
        'Sicht- & Simulationsweite: „view-distance = 8“ und „simulation-distance = 6“ reduzieren die aktiven Chunks um rund 60 % bei kaum sichtbarem Unterschied.',
        'SD-Karte schonen: „sync-chunk-writes = false“ verhindert Mikroruckler beim Speichern der Welt auf der microSD-Karte.',
        'Kühlung beachten: Über 80 °C taktet der Raspberry Pi herunter — ein aktiver Kühler hält die CPU meist unter 55 °C.',
      ],
    },
    'multi-instance': {
      title: 'Mehrere Instanzen gleichzeitig & RAM-Guard',
      summary:
        'Du kannst beliebig viele Minecraft-Welten anlegen und mehrere davon gleichzeitig auf verschiedenen Ports betreiben.',
      bullets: [
        'Automatische Ports: RedBerry vergibt automatisch freie Ports (25565, 25566, 25567 …). Spieler verbinden sich mit „redberry.local:25566“ oder „<Pi-IP>:25566“.',
        'RAM-Guard: Bevor eine Instanz startet, prüft RedBerry ob genug freier RAM plus System-Puffer (Standard: 512 MB, anpassbar unter Einstellungen) vorhanden ist.',
        'Wenn der RAM nicht reicht, zeigt RedBerry einen Dialog an, in dem du direkt eine andere laufende Instanz stoppen kannst.',
      ],
    },
    network: {
      title: 'Mit Freunden verbinden (Heimnetz & Internet)',
      summary:
        'Im eigenen WLAN/LAN funktioniert „redberry.local:25565“ oder die lokale IP-Adresse deines Raspberry Pi sofort ohne weitere Einrichtung.',
      bullets: [
        'Für Freunde über das Internet: Richte in deinem Router eine Portfreigabe (TCP) nur für deinen Minecraft-Port ein (z. B. 25565 → Raspberry Pi IP).',
        'Wichtig für die Sicherheit: Gib im Router niemals Port 80 des RedBerry-Admin-Panels ungeschützt ins Internet frei!',
        'Aktiviere in „Einstellungen & Updates“ den Passwortschutz, sobald andere Personen im selben Netzwerk Zugriff haben könnten.',
      ],
    },
    'java-backups': {
      title: 'Java-Versionen (21 & 25) & Welt-Backups',
      summary:
        'RedBerry kümmert sich automatisch um die richtige Java-Version und bietet integrierte Backups pro Instanz.',
      bullets: [
        'Automatisches Java 25: Minecraft 26.x benötigt Java 25, ältere 1.21.x-Versionen laufen auf Java 21. Fehlt Java 25 auf dem Pi, lädt RedBerry beim ersten Start automatisch Eclipse Temurin 25 (ARM64) herunter.',
        'Backups: Im Tab „Backups“ kannst du jederzeit ein komprimiertes .tar.gz-Archiv deiner Welt erstellen.',
        'Wiederherstellen: Stoppe die Instanz zuerst, bevor du ein Backup wiederherstellst, damit keine Dateien im laufenden Betrieb beschädigt werden.',
      ],
    },
    'ota-auth': {
      title: '1-Klick-Updates (OTA) & Passwort vergessen',
      summary:
        'Du musst deine SD-Karte für RedBerry-Updates nicht neu flashen — Programmdateien und deine Welten sind strikt getrennt.',
      bullets: [
        'Datensicherheit beim Update: RedBerry liegt in /opt/redberry, alle Welten, Einstellungen und Backups liegen in /var/lib/redberry und werden bei Updates niemals überschrieben.',
        'Automatischer Rollback: Schlägt ein Update fehl, stellt der Watchdog beim Neustart automatisch die vorherige Version wieder her.',
        'Admin-Passwort vergessen? Per SSH auf den Pi verbinden und „sudo -u redberry /opt/redberry/redberry --data-dir /var/lib/redberry --reset-auth“ ausführen.',
      ],
    },
  },
  commands: {
    'gamemode-creative': 'Spieler sofort in den Kreativmodus setzen',
    'gamemode-survival': 'Alle aktiven Spieler in den Überlebensmodus setzen',
    op: 'Spieler sofort zum Operator (Admin) machen',
    'whitelist-toggle': 'Whitelist live aktivieren oder deaktivieren',
    'whitelist-add': 'Spieler live zur Whitelist hinzufügen',
    'time-day': 'Tageszeit auf Morgen / Tag setzen',
    'weather-clear': 'Regen oder Gewitter sofort beenden',
    difficulty: 'Schwierigkeitsgrad im laufenden Spiel ändern',
    'save-all': 'Welt sofort vollständig auf die SD-Karte speichern',
  },
};
